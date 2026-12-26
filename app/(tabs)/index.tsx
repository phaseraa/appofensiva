import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Plus, Snowflake, Check } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { AppHeader } from '@/components/AppHeader';
import { CloveMoodBadge } from '@/components/CloveMoodBadge';
import { SettingsModal } from '@/components/SettingsModal';
import { HabitPath, buildWeekEntries } from '@/components/HabitPath';
import { CatMascot, type CatMood } from '@/components/CatMascot';
import { ConfirmCompleteModal } from '@/components/ConfirmCompleteModal';
import { CelebrationModal } from '@/components/CelebrationModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import {
  XP_PER_TASK,
  XP_DAY_BONUS,
  COINS_PER_CHEST,
  HABIT_ICONS,
  HABIT_COLORS,
  type Habit,
  type WeekRewardType,
} from '@/lib/types';
import { useWallpaper } from '@/hooks/useWallpaperPreference';

// Transição "Criando caminho": duração da tela dedicada de montagem da semana.
const BUILDING_MS = 1800;

export default function HojeScreen() {
  const {
    data,
    loading,
    theme,
    streak,
    streakGuaranteed,
    dayComplete,
    activeHabits,
    todayRecord,
    weekPlan,
    weekActive,
    weekExpired,
    startWeek,
    claimWeekReward,
    isRewardClaimed,
    openChest,
    completeHabit,
    cloveMood,
  } = useHabitData();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const router = useRouter();
  const [pendingHabit, setPendingHabit] = useState<Habit | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [rewardInfo, setRewardInfo] = useState<{ title: string; detail: string } | null>(null);
  const [building, setBuilding] = useState(false);
  const [pathHeight, setPathHeight] = useState(0);
  const { wallpaper, scrimIntensity } = useWallpaper();

  // Virou a semana (plano expirado) e ainda há metas → monta o novo caminho
  // com a tela de transição. A edição das metas acontece no modal de planejo.
  const needsPlan = !loading && activeHabits.length > 0 && (!weekActive || weekExpired);

  // Quando o dia fecha (última tarefa confirmada), dispara a comemoração.
  const justCompletedRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (loading) return;
    if (justCompletedRef.current === null) {
      justCompletedRef.current = dayComplete;
      return;
    }
    if (dayComplete && !justCompletedRef.current) {
      justCompletedRef.current = true;
      setCelebrate(true);
    } else if (!dayComplete) {
      justCompletedRef.current = false;
    }
  }, [loading, dayComplete]);

  const entries = useMemo(
    () =>
      weekActive && weekPlan
        ? buildWeekEntries({
            plan: weekPlan,
            habits: data.habits,
            history: data.history,
            today,
            dayComplete,
            isRewardClaimed,
          })
        : [],
    [weekActive, weekPlan, data.habits, data.history, data.today_key_ignored ?? data.lastActiveDate, dayComplete, isRewardClaimed]
  );

  const catMood: CatMood = dayComplete
    ? 'celebrating'
    : cloveMood === 'angry' || cloveMood === 'furious'
      ? 'worried'
      : streak > 0 && !streakGuaranteed
        ? 'worried'
        : 'idle';

  const handleOpenReward = (date: string, type: WeekRewardType) => {
    if (type === 'chest') {
      openChest(date);
      const info = claimWeekReward(date, 'chest');
      setRewardInfo({
        title: 'Presente resgatado!',
        detail: `+${XP_PER_CHEST_LABEL} XP e +${info.coins} Clove Coins`,
      });
    } else if (type === 'coins') {
      const info = claimWeekReward(date, 'coins');
      setRewardInfo({
        title: 'Clove Coins!',
        detail: `+${info.coins} Clove Coins na sua carteira`,
      });
    } else {
      claimWeekReward(date, 'potion');
      setRewardInfo({
        title: 'Poção de XP em Dobro!',
        detail: 'Uma poção foi adicionada ao seu inventário. Use na Loja!',
      });
    }
  };

  const background = (
    <View pointerEvents="none" style={styles.wallpaperBackground}>
      {wallpaper.source ? (
        <ImageBackground
          source={wallpaper.source}
          style={StyleSheet.absoluteFill}
          imageStyle={{ resizeMode: 'cover' }}
          blurRadius={Platform.OS === 'web' ? 0 : 2}
        >
          <View style={[styles.wallpaperScrim, { backgroundColor: theme.overlay, opacity: scrimIntensity }]} />
          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            colors={[
              'rgba(0, 0, 0, 0.55)',
              'rgba(0, 0, 0, 0.15)',
              'transparent',
              'transparent',
              'rgba(0, 0, 0, 0.15)',
              'rgba(0, 0, 0, 0.55)',
            ]}
            locations={[0, 0.14, 0.3, 0.7, 0.86, 1]}
          />
          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.12)']}
            locations={[0, 0.18, 0.82, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          />
          <LinearGradient
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.12)']}
            locations={[0, 0.18, 0.82, 1]}
          />
        </ImageBackground>
      ) : null}
    </View>
  );

  if (building) {
    return <BuildingScreen theme={theme} />;
  }

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      {background}
      <View style={styles.contentLayer}>
        <AppHeader onOpenSettings={() => setSettingsOpen(true)} />
        <CloveMoodBadge onPress={() => router.navigate('/(tabs)/calendario')} />

        {loading ? null : activeHabits.length === 0 ? (
          <EmptyState theme={theme} />
        ) : needsPlan ? (
          <WeekPlanner
            theme={theme}
            habits={data.habits}
            presetIds={weekExpired && weekPlan ? weekPlan.habitIds : activeHabits.map((h) => h.id)}
            onStart={(ids) => {
              startWeek(ids);
              setBuilding(true);
            }}
          />
        ) : (
          <View style={styles.pathWrap}>
            <Animated.View entering={FadeIn.delay(80)} style={StyleSheet.absoluteFill}>
              <HabitPath
                entries={entries}
                theme={theme}
                onOpenReward={handleOpenReward}
                requestComplete={(id) => {
                  const habit = activeHabits.find((h) => h.id === id);
                  if (habit) setPendingHabit(habit);
                }}
              />
            </Animated.View>
            <View pointerEvents="box-none" style={styles.mascotOverlay} onLayout={(e) => setPathHeight(e.nativeEvent.layout.height)}>
              <CatMascot mood={catMood} theme={theme} containerHeight={pathHeight} cloveMood={cloveMood} />
            </View>
          </View>
        )}
      </View>

      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <ConfirmCompleteModal
        visible={pendingHabit !== null}
        habitName={pendingHabit?.name ?? ''}
        theme={theme}
        onConfirm={() => {
          if (pendingHabit) completeHabit(pendingHabit.id);
          setPendingHabit(null);
        }}
        onCancel={() => setPendingHabit(null)}
      />

      <Modal visible={rewardInfo !== null} transparent animationType="fade">
        <Pressable
          style={[styles.rewardBackdrop, { backgroundColor: theme.overlay }]}
          onPress={() => setRewardInfo(null)}
        >
          <Pressable
            style={[styles.rewardCard, { backgroundColor: theme.card, borderColor: theme.yellow }]}
            onPress={() => {}}
          >
            <LottieView
              source={require('@/assets/animations/gift.json')}
              autoPlay
              loop
              style={styles.rewardLottie}
            />
            <Text style={[styles.rewardTitle, { color: theme.text }]}>{rewardInfo?.title}</Text>
            <Text style={[styles.rewardXp, { color: theme.orange }]}>{rewardInfo?.detail}</Text>
            <Pressable
              style={[styles.rewardButton, { backgroundColor: theme.primary }]}
              onPress={() => setRewardInfo(null)}
            >
              <Text style={[styles.rewardButtonText, { color: theme.onPrimary }]}>Legal!</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <CelebrationModal
        visible={celebrate}
        onClose={() => setCelebrate(false)}
        theme={theme}
        streak={streak}
        xpGained={activeHabits.length * XP_PER_TASK + XP_DAY_BONUS}
        taskCount={activeHabits.length}
      />

      <OnboardingModal />
    </View>
  );
}

const XP_PER_CHEST_LABEL = 25;

// Tela dedicada de transição: "Criando seu caminho com a Clove...".
function BuildingScreen({ theme }: { theme: ReturnType<typeof useHabitData>['theme'] }) {
  const { startWeek } = { startWeek: undefined as unknown as ((ids: string[]) => void) | undefined };
  return (
    <View style={[styles.safe, styles.building, { backgroundColor: theme.background }]}>
      <LottieView
        source={require('@/assets/animations/gatoatemais.json')}
        autoPlay
        loop
        style={styles.buildingCat}
      />
      <Text style={[styles.buildingTitle, { color: theme.text }]}>
        Criando seu caminho{'\n'}com a Clove...
      </Text>
      <View style={[styles.buildingTrack, { backgroundColor: theme.track }]}>
        <View style={[styles.buildingBar, { backgroundColor: theme.primary }]} />
      </View>
      <Text style={[styles.buildingHint, { color: theme.textMuted }]}>
        Montando a trilha da semana e posicionando as recompensas.
      </Text>
    </View>
  );
}

// Planejamento da semana fixa: escolher/reordenar as metas uma única vez.
function WeekPlanner({
  theme,
  habits,
  presetIds,
  onStart,
}: {
  theme: ReturnType<typeof useHabitData>['theme'];
  habits: Habit[];
  presetIds: string[];
  onStart: (ids: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>(presetIds);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <View style={styles.plannerWrap}>
      <Animated.View entering={FadeInDown} style={styles.plannerCard}>
        <Text style={[styles.plannerTitle, { color: theme.text }]}>Monte sua semana</Text>
        <Text style={[styles.plannerHint, { color: theme.textMuted }]}>
          Escolha as metas diárias que valem até o fim da semana. Depois de começar, a trilha
          fica travada até a próxima semana.
        </Text>
        <View style={styles.plannerList}>
          {habits.map((habit) => {
            const on = selected.includes(habit.id);
            return (
              <Pressable
                key={habit.id}
                onPress={() => toggle(habit.id)}
                style={[
                  styles.plannerRow,
                  { backgroundColor: theme.cardAlt, borderColor: theme.border },
                  on && { borderColor: theme.primary, backgroundColor: theme.primarySoft },
                ]}
              >
                <View style={[styles.plannerIcon, { backgroundColor: `${habit.color}22` }]}>
                  <Text style={styles.plannerIconText}>{habit.icon}</Text>
                </View>
                <Text style={[styles.plannerName, { color: theme.text }]} numberOfLines={1}>
                  {habit.name}
                </Text>
                <View
                  style={[
                    styles.plannerCheck,
                    { borderColor: on ? theme.primary : theme.border },
                    on && { backgroundColor: theme.primary },
                  ]}
                >
                  {on && <Check size={14} color={theme.onPrimary} strokeWidth={3} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={[
            styles.plannerStart,
            { backgroundColor: selected.length > 0 ? theme.primary : theme.track },
          ]}
          disabled={selected.length === 0}
          onPress={() => onStart(selected)}
        >
          <Text style={[styles.plannerStartText, { color: theme.onPrimary }]}>
            Criar caminho da semana
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function EmptyState({ theme }: { theme: ReturnType<typeof useHabitData>['theme'] }) {
  return (
    <Animated.View entering={FadeInDown} style={styles.empty}>
      <LottieView
        source={require('@/assets/animations/nadaainda.json')}
        autoPlay
        loop
        style={styles.emptyCat}
      />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>Nenhuma meta ainda</Text>
      <Text style={[styles.emptyText, { color: theme.textMuted }]}>
        Crie sua primeira meta diária na aba Metas e comece sua ofensiva!
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  wallpaperBackground: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  wallpaperScrim: {
    ...StyleSheet.absoluteFill,
    opacity: 0.45,
  },
  contentLayer: {
    flex: 1,
    zIndex: 2,
    elevation: 2,
  },
  pathWrap: {
    flex: 1,
  },
  mascotOverlay: {
    position: 'absolute',
    top: 36,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
    elevation: 8,
  },
  building: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  buildingCat: {
    width: 200,
    height: 200,
  },
  buildingTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 22,
    textAlign: 'center',
    lineHeight: 30,
  },
  buildingTrack: {
    alignSelf: 'stretch',
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  buildingBar: {
    height: '100%',
    width: '40%',
    borderRadius: 6,
  },
  buildingHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    textAlign: 'center',
  },
  plannerWrap: {
    flex: 1,
    padding: 16,
  },
  plannerCard: {
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
    padding: 18,
    gap: 12,
  },
  plannerTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
  },
  plannerHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 19,
  },
  plannerList: {
    gap: 8,
  },
  plannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 2,
    padding: 12,
  },
  plannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plannerIconText: {
    fontSize: 20,
  },
  plannerName: {
    flex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  plannerCheck: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plannerStart: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  plannerStartText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
  },
  rewardBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  rewardCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    borderWidth: 3,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  rewardLottie: {
    width: 110,
    height: 110,
  },
  rewardTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 22,
  },
  rewardXp: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    textAlign: 'center',
  },
  rewardButton: {
    alignSelf: 'stretch',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  rewardButtonText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyCat: {
    width: 180,
    height: 180,
  },
  emptyTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
