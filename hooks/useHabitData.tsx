import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Appearance, StatusBar, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData, CloveMood, DayRecord, Habit, ThemeMode, WeekPathStatus, WeekRhythm } from '@/lib/types';
import { XP_DAY_BONUS, XP_PER_TASK, XP_PER_CHEST, COINS_PER_TASK, COINS_DAY_BONUS, COINS_PER_CHEST, XP_WEEK_BONUS, COINS_WEEK_BONUS, POTION_DURATION_MS, MAX_FREEZES, FREEZE_COIN_COST, POTION_COIN_COST, ADJUST_PASS_COST } from '@/lib/types';
import { addDays, dayDiff, todayKey, weekStartKey } from '@/lib/date';
import { iconKeyFor, preloadTaskMedia, COLOR_TO_NAME } from '@/lib/taskMedia';
import { moodForClosedDay, streakBeforeDate, currentCloveMood, computeMoodStats } from '@/lib/clove';
import { darkColors, lightColors, type ThemeColors } from '@/lib/theme';

const STORAGE_KEY = '@rastreador-habitos:v2';

const EMPTY_DATA: AppData = {
  habits: [],
  history: [],
  frozenDates: [],
  xp: 0,
  cloveCoins: 0,
  freezes: 0,
  openedChests: [],
  potions: 0,
  xpBoostUntil: null,
  profile: { name: 'Aventureiro', avatar: '🐱', username: 'aventureiro', photoUri: null },
  theme: 'system',
  lastActiveDate: null,
  weekKey: null,
  weekPathStatus: 'draft' as WeekPathStatus,
  lockedWeekId: null,
  weekRhythm: 'padrao' as WeekRhythm,
  adjustPassUsed: false,
  onboarded: false,
  moodHistory: {},
};

function normalize(raw: unknown): AppData {
  if (!raw || typeof raw !== 'object') return EMPTY_DATA;
  const d = raw as Partial<AppData>;
  return {
    habits: Array.isArray(d.habits)
      ? d.habits.map((h, i) => {
          const habit = (h ?? {}) as Partial<Habit>;
          return {
            id: typeof habit.id === 'string' ? habit.id : `${Date.now()}-m${i}`,
            name: String(habit.name ?? 'Meta'),
            // Tarefas salvas com emoji migram para a chave do PNG; cor
            // ausente/inválida cai no azul. Nada de progresso se perde.
            icon: iconKeyFor(habit.icon),
            color: COLOR_TO_NAME[habit.color ?? ''] ? habit.color! : '#1CB0F6',
            createdAt: String(habit.createdAt ?? todayKey()),
          };
        })
      : [],
    history: Array.isArray(d.history) ? d.history : [],
    frozenDates: Array.isArray(d.frozenDates) ? d.frozenDates : [],
    xp: typeof d.xp === 'number' ? d.xp : 0,
    cloveCoins: typeof d.cloveCoins === 'number' ? d.cloveCoins : 0,
    freezes: typeof d.freezes === 'number' ? d.freezes : 0,
    openedChests: Array.isArray(d.openedChests) ? d.openedChests : [],
    potions: typeof d.potions === 'number' ? d.potions : 0,
    xpBoostUntil: typeof d.xpBoostUntil === 'number' ? d.xpBoostUntil : null,
    profile:
      d.profile && typeof d.profile === 'object'
        ? {
            name: String(d.profile.name ?? 'Aventureiro'),
            avatar: String(d.profile.avatar ?? '🐱'),
            username: String(d.profile.username ?? 'aventureiro'),
            photoUri: typeof d.profile.photoUri === 'string' ? d.profile.photoUri : null,
          }
        : EMPTY_DATA.profile,
    // 'system' é o padrão; escolhas explícitas (light/dark) são mantidas.
    theme: d.theme === 'dark' || d.theme === 'light' ? d.theme : 'system',
    lastActiveDate: typeof d.lastActiveDate === 'string' ? d.lastActiveDate : null,
    weekKey: typeof d.weekKey === 'string' ? d.weekKey : null,
    // Caminho da semana: quem já tinha metas salvas sem rascunho pendente
    // (semana ativa) é considerado travado — nunca fica preso em rascunho.
    weekPathStatus: d.weekPathStatus === 'locked' ? 'locked' : 'draft',
    lockedWeekId: typeof d.lockedWeekId === 'string' ? d.lockedWeekId : null,
    weekRhythm: d.weekRhythm === 'leve' || d.weekRhythm === 'bonus' ? d.weekRhythm : 'padrao',
    adjustPassUsed: d.adjustPassUsed === true,
    // Quem já usava o app (tem dados salvos) não precisa rever o onboarding.
    onboarded:
      typeof d.onboarded === 'boolean'
        ? d.onboarded
        : Array.isArray(d.habits) && d.habits.length > 0,
    moodHistory: d.moodHistory && typeof d.moodHistory === 'object' ? d.moodHistory : {},
  };
}

interface StreakInfo {
  value: number;
  guaranteedToday: boolean;
}

function computeStreak(history: DayRecord[], habits: Habit[], today: string, frozenDates: string[]): StreakInfo {
  const complete = new Set(
    history
      .filter((r) => r.completedHabitIds.length > 0 && habits.length > 0 &&
        habits.every((h) => r.completedHabitIds.includes(h.id)))
      .map((r) => r.date)
  );
  const frozen = new Set(frozenDates);

  // Conta a ofensiva de hoje para trás: dias completos ou congelados mantêm a chama.
  let value = 0;
  let cursor = today;
  let guaranteedToday = false;
  if (complete.has(today) || frozen.has(today)) {
    guaranteedToday = complete.has(today);
    while (complete.has(cursor) || frozen.has(cursor)) {
      value += 1;
      cursor = addDays(cursor, -1);
    }
  } else if (complete.has(addDays(today, -1)) || frozen.has(addDays(today, -1))) {
    // Dia de hoje ainda em aberto: a ofensiva conquistada até ontem continua valendo.
    let y = addDays(today, -1);
    while (complete.has(y) || frozen.has(y)) {
      value += 1;
      y = addDays(y, -1);
    }
  }
  return { value, guaranteedToday };
}

interface HabitContextValue {
  data: AppData;
  loading: boolean;
  today: string;
  todayRecord: DayRecord | undefined;
  theme: ThemeColors;
  isDark: boolean;
  streak: number;
  streakGuaranteed: boolean;
  dayComplete: boolean;
  completedCount: number;
  activeHabits: Habit[];
  progress: number;
  addHabit: (name: string, icon: string, color: string) => void;
  editHabit: (id: string, name: string, icon: string, color: string) => void;
  removeHabit: (id: string) => void;
  moveHabit: (id: string, direction: -1 | 1) => void;
  completeHabit: (id: string) => void;
  setOnboarded: () => void;
  lockWeek: () => void;
  buyFreeze: () => boolean;
  buyPotion: () => boolean;
  activatePotion: () => boolean;
  xpBoostActive: boolean;
  setProfile: (name: string, username: string) => void;
  setProfilePhoto: (photoUri: string | null) => void;
  setTheme: (theme: ThemeMode) => void;
  isChestOpen: (key: string) => boolean;
  openChest: (key: string) => void;
  resetAllData: () => void;
  /** Semana ativa com a trilha trancada (null = ainda em preparação/edição). */
  weekLocked: boolean;
  /** Chave da semana ativa; muda na virada (domingo) e libera a edição das metas. */
  weekKey: string | null;
  /** Caminho da semana: 'draft' em preparação, 'locked' após confirmar a prévia. */
  weekPathStatus: WeekPathStatus;
  /** Identificador da semana selada (persistido; null = nenhuma semana selada). */
  lockedWeekId: string | null;
  /** Ritmo escolhido no modal de confirmação ('padrao' | 'leve' | 'bonus'). */
  weekRhythm: WeekRhythm;
  /** true quando o único Passe de Ajuste da semana já foi gasto. */
  adjustPassUsed: boolean;
  /** Sela o caminho da semana com o ritmo escolhido (grava lockedWeekId no AsyncStorage). */
  lockWeekPath: (rhythm: WeekRhythm) => void;
  /** Gasta o Passe de Ajuste (1x/semana, custa cloveCoins): troca uma meta da trilha sem bônus no nó. */
  useAdjustPass: (removeId: string, addName: string, addIcon: string, addColor: string) => boolean;
  cloveMood: CloveMood;
  moodStats: { animatedStreak: number; bestStreak: number; recent: { date: string; mood: CloveMood | null }[] };
}

const HabitDataContext = createContext<HabitContextValue | null>(null);

export function useHabitData(): HabitContextValue {
  const ctx = useContext(HabitDataContext);
  if (!ctx) throw new Error('useHabitData deve ser usado dentro de HabitDataProvider');
  return ctx;
}

export function HabitDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState(() => todayKey());
  // Após um reset completo, ignora a próxima execução das rotinas de virada
  // (evita que o estado zerado dispare regras de dia perdido / onboarding).
  const justResetRef = useRef(false);

  // Pré-carrega os PNGs de botões e ícones no arranque (sem piscar no toque).
  useEffect(() => {
    preloadTaskMedia();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        setData(normalize(raw ? JSON.parse(raw) : null));
      } catch {
        setData(EMPTY_DATA);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Virada do dia: valida a data do aparelho ao abrir e a cada retorno do segundo plano.
  useEffect(() => {
    if (loading) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setToday(todayKey());
      }
    });
    return () => subscription.remove();
  }, [loading]);

  const persist = useCallback(async (next: AppData) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // falha silenciosa: dados permanecem em memória
    }
  }, []);

  const commit = useCallback(
    (fn: (prev: AppData) => AppData) => {
      setData((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  // Regra de virada: se o último dia ativo ficou incompleto, consome um bloqueio
  // (marcando o dia como congelado) ou zera a ofensiva.
  const previousDayHandledRef = useRef<string | null>(null);
  useEffect(() => {
    if (loading) return;
    if (justResetRef.current) return;
    if (previousDayHandledRef.current === today) return;
    previousDayHandledRef.current = today;

    commit((prev) => {
      let next = prev;
      if (prev.lastActiveDate && dayDiff(today, prev.lastActiveDate) > 0) {
        const missed = prev.lastActiveDate;
        const record = prev.history.find((r) => r.date === missed);
        const wasComplete =
          !!record && prev.habits.length > 0 && prev.habits.every((h) => record.completedHabitIds.includes(h.id));
        let consumedFreeze = false;
        if (!wasComplete && !prev.frozenDates.includes(missed)) {
          if (prev.freezes > 0) {
            consumedFreeze = true;
            next = {
              ...prev,
              freezes: prev.freezes - 1,
              frozenDates: [...prev.frozenDates, missed],
            };
          }
          // Sem bloqueio: a ofensiva simplesmente zera (ela é calculada do histórico).
        }
        // Humor da Clove no dia que ficou em aberto (histórico diário).
        if (!next.moodHistory[missed] || wasComplete) {
          const mood = moodForClosedDay({
            wasComplete,
            wasFrozen: consumedFreeze || prev.frozenDates.includes(missed),
            streakBefore: streakBeforeDate(prev.history, prev.habits, missed),
          });
          next = { ...next, moodHistory: { ...next.moodHistory, [missed]: mood } };
        }
      }
      return { ...next, lastActiveDate: today };
    });
  }, [loading, today, commit]);

  const activeHabits = useMemo(() => data.habits, [data.habits]);

  const xpBoostActive = !!(data.xpBoostUntil && data.xpBoostUntil > Date.now());

  const moveHabit = useCallback((id: string, direction: -1 | 1) => {
    commit((prev) => {
      const index = prev.habits.findIndex((h) => h.id === id);
      const target = index + direction;
      if (index === -1 || target < 0 || target >= prev.habits.length) return prev;
      const habits = [...prev.habits];
      [habits[index], habits[target]] = [habits[target], habits[index]];
      return { ...prev, habits };
    });
  }, [commit]);

  const todayRecord = useMemo(
    () => data.history.find((r) => r.date === today),
    [data.history, today]
  );

  const streakInfo = useMemo(
    () => computeStreak(data.history, data.habits, today, data.frozenDates),
    [data.history, data.habits, today, data.frozenDates]
  );

  const completedCount = todayRecord ? todayRecord.completedHabitIds.length : 0;
  const dayComplete = activeHabits.length > 0 && completedCount === activeHabits.length;
  const progress = activeHabits.length > 0 ? completedCount / activeHabits.length : 0;

  const addHabit = useCallback(
    (name: string, icon: string, color: string) => {
      commit((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: name.trim(),
            icon,
            color,
            createdAt: todayKey(),
          },
        ],
      }));
    },
    [commit]
  );

  const editHabit = useCallback(
    (id: string, name: string, icon: string, color: string) => {
      commit((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === id ? { ...h, name: name.trim(), icon, color } : h
        ),
      }));
    },
    [commit]
  );

  const removeHabit = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        history: prev.history.map((rec) => ({
          ...rec,
          completedHabitIds: rec.completedHabitIds.filter((hid) => hid !== id),
        })),
      }));
    },
    [commit]
  );

  // Uma vez concluída, a tarefa fica travada no dia: nunca é desmarcada,
  // então o XP só pode ser somado uma única vez por tarefa.
  const completeHabit = useCallback(
    (id: string) => {
      commit((prev) => {
        const existing = prev.history.find((r) => r.date === today);
        const current: DayRecord = existing ?? { date: today, completedHabitIds: [] };
        if (current.completedHabitIds.includes(id)) return prev;
        const completedHabitIds = [...current.completedHabitIds, id];
        const history = [
          { date: today, completedHabitIds },
          ...prev.history.filter((r) => r.date !== today),
        ];

        const active = prev.habits;
        const nowComplete =
          active.length > 0 && active.every((h) => completedHabitIds.includes(h.id));

        let xp = prev.xp;
        // Poção 2x dobra apenas o XP da tarefa; moedas nunca dobram.
        if (xpBoostActive) {
          xp += XP_PER_TASK * 2;
        } else {
          xp += XP_PER_TASK;
        }
        if (nowComplete) xp += XP_DAY_BONUS;

        const coinsGained = COINS_PER_TASK + (nowComplete ? COINS_DAY_BONUS : 0);

        const moodHistory =
          nowComplete && !prev.moodHistory[today]
            ? { ...prev.moodHistory, [today]: 'animated' as const }
            : prev.moodHistory;

        return { ...prev, history, xp, cloveCoins: prev.cloveCoins + coinsGained, moodHistory };
      });
    },
    [commit, today, xpBoostActive]
  );

  const setOnboarded = useCallback(() => {
    commit((prev) => (prev.onboarded ? prev : { ...prev, onboarded: true }));
  }, [commit]);

  // Tranca a semana atual: a trilha passa a ter recompensas (baú, poção 2x,
  // moedas) e as metas ficam congeladas até a próxima virada de semana.
  const lockWeek = useCallback(() => {
    commit((prev) => (prev.weekKey === null ? { ...prev, weekKey: weekStartKey(todayKey()) } : prev));
  }, [commit]);

  // Virada de semana: se a semana ativa não é a semana de hoje, destranca
  // (weekKey = null) para que as metas possam ser editadas e reordenadas. Se
  // a semana transcorreu 7/7 completa, paga o bônus de fechamento de semana.
  const weekRollHandledRef = useRef<string | null>(null);
  useEffect(() => {
    if (loading) return;
    if (weekRollHandledRef.current === today) return;
    weekRollHandledRef.current = today;
    commit((prev) => {
      if (prev.weekKey === null) return prev;
      if (prev.weekKey === weekStartKey(today)) return prev;
      // Bônus de 7/7: os 7 dias da semana ativa precisam estar completos.
      const weekDates: string[] = [];
      for (let i = 0; i < 7; i++) weekDates.push(addDays(prev.weekKey, i));
      const weekPerfect = weekDates.every((date) => {
        const rec = prev.history.find((r) => r.date === date);
        return !!rec && prev.habits.length > 0 &&
          prev.habits.every((h) => rec.completedHabitIds.includes(h.id));
      });
      return {
        ...prev,
        weekKey: null,
        xp: weekPerfect ? prev.xp + XP_WEEK_BONUS : prev.xp,
        cloveCoins: weekPerfect ? prev.cloveCoins + COINS_WEEK_BONUS : prev.cloveCoins,
      };
    });
  }, [loading, today, commit]);

  const buyFreeze = useCallback(() => {
    let ok = false;
    commit((prev) => {
      if (prev.freezes >= MAX_FREEZES || prev.cloveCoins < FREEZE_COIN_COST) return prev;
      ok = true;
      return {
        ...prev,
        freezes: prev.freezes + 1,
        cloveCoins: prev.cloveCoins - FREEZE_COIN_COST,
      };
    });
    return ok;
  }, [commit]);

  const buyPotion = useCallback(() => {
    let ok = false;
    commit((prev) => {
      if (prev.cloveCoins < POTION_COIN_COST) return prev;
      ok = true;
      return {
        ...prev,
        cloveCoins: prev.cloveCoins - POTION_COIN_COST,
        potions: prev.potions + 1,
      };
    });
    return ok;
  }, [commit]);

  const activatePotion = useCallback(() => {
    let ok = false;
    commit((prev) => {
      if (prev.potions <= 0 || (prev.xpBoostUntil && prev.xpBoostUntil > Date.now())) return prev;
      ok = true;
      return { ...prev, potions: prev.potions - 1, xpBoostUntil: Date.now() + POTION_DURATION_MS };
    });
    return ok;
  }, [commit]);

  const setProfile = useCallback(
    (name: string, username: string) => {
      commit((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: name.trim() || 'Aventureiro',
          username: username.trim().replace(/^@/, '') || 'aventureiro',
        },
      }));
    },
    [commit]
  );

  const setProfilePhoto = useCallback(
    (photoUri: string | null) => {
      commit((prev) => ({ ...prev, profile: { ...prev.profile, photoUri } }));
    },
    [commit]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      commit((prev) => ({ ...prev, theme }));
    },
    [commit]
  );

  // Sela o caminho da semana: bloqueia edição das metas até a próxima virada.
  const lockWeekPath = useCallback(
    (rhythm: WeekRhythm) => {
      commit((prev) => ({
        ...prev,
        weekPathStatus: 'locked',
        lockedWeekId: weekStartKey(todayKey()),
        weekRhythm: rhythm,
        adjustPassUsed: false,
      }));
    },
    [commit]
  );

  // Passe de Ajuste: única troca pontual permitida com o caminho selado.
  // Custa moedas e não rende bônus; a trava anti-fraude garante 1x por semana.
  const useAdjustPass = useCallback(
    (removeId: string, addName: string, addIcon: string, addColor: string) => {
      let ok = false;
      commit((prev) => {
        if (prev.weekPathStatus !== 'locked' || prev.adjustPassUsed) return prev;
        if (prev.cloveCoins < ADJUST_PASS_COST) return prev;
        if (prev.habits.length === 0) return prev;
        ok = true;
        return {
          ...prev,
          cloveCoins: prev.cloveCoins - ADJUST_PASS_COST,
          adjustPassUsed: true,
          habits: [
            ...prev.habits.filter((h) => h.id !== removeId),
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              name: addName.trim(),
              icon: addIcon,
              color: addColor,
              createdAt: todayKey(),
            },
          ],
        };
      });
      return ok;
    },
    [commit]
  );

  const isChestOpen = useCallback(
    (key: string) => data.openedChests.includes(key),
    [data.openedChests]
  );

  const resetAllData = useCallback(() => {
    (async () => {
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch {
        // falha ao limpar: segue com estado zerado em memória
      }
      justResetRef.current = true;
      previousDayHandledRef.current = null;
      setData({ ...EMPTY_DATA, onboarded: false });
    })();
  }, []);

  const openChest = useCallback(
    (key: string) => {
      commit((prev) => {
        if (prev.openedChests.includes(key)) return prev;
        return { ...prev, openedChests: [...prev.openedChests, key], xp: prev.xp + XP_PER_CHEST, cloveCoins: prev.cloveCoins + COINS_PER_CHEST };
      });
    },
    [commit]
  );

  const colorScheme = useColorScheme();
  // useColorScheme cobre a maioria dos casos; o listener garante atualização
  // em plataformas/RN onde ele não re-renderiza sozinho.
  const [systemScheme, setSystemScheme] = useState(Appearance.getColorScheme());
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme: cs }) => setSystemScheme(cs));
    return () => sub.remove();
  }, []);

  const resolvedTheme =
    data.theme === 'system'
      ? (colorScheme ?? systemScheme) === 'dark'
        ? 'dark'
        : 'light'
      : data.theme;
  const theme = resolvedTheme === 'dark' ? darkColors : lightColors;

  // Humor atual da Clove: dia fechado → animada; em aberto → neutra, ou
  // brava/furiosa se ontem foi perdido sem bloqueio (fonte única: moodHistory).
  const cloveMood = useMemo(
    () => currentCloveMood({
      dayComplete,
      hasHabits: activeHabits.length > 0,
      history: data.history,
      habits: data.habits,
      frozenDates: data.frozenDates,
      today,
    }),
    [dayComplete, activeHabits.length, data.history, data.habits, data.frozenDates, today]
  );

  const moodStats = useMemo(
    () => computeMoodStats(data.moodHistory, today),
    [data.moodHistory, today]
  );

  useEffect(() => {
    StatusBar.setBarStyle(resolvedTheme === 'dark' ? 'light-content' : 'dark-content');
  }, [resolvedTheme]);

  const value: HabitContextValue = {
    data,
    loading,
    today,
    todayRecord,
    theme,
    isDark: resolvedTheme === 'dark',
    streak: streakInfo.value,
    streakGuaranteed: streakInfo.guaranteedToday,
    dayComplete,
    completedCount,
    activeHabits,
    progress,
    addHabit,
    editHabit,
    removeHabit,
    moveHabit,
    completeHabit,
    setOnboarded,
    lockWeek,
    buyFreeze,
    buyPotion,
    activatePotion,
    xpBoostActive,
    setProfile,
    setProfilePhoto,
    setTheme,
    isChestOpen,
    openChest,
    resetAllData,
    weekLocked: data.weekKey !== null || data.weekPathStatus === 'locked',
    weekKey: data.weekKey,
    weekPathStatus: data.weekPathStatus,
    lockedWeekId: data.lockedWeekId,
    weekRhythm: data.weekRhythm,
    adjustPassUsed: data.adjustPassUsed,
    lockWeekPath,
    useAdjustPass,
    cloveMood,
    moodStats,
  };

  return <HabitDataContext.Provider value={value}>{children}</HabitDataContext.Provider>;
}
