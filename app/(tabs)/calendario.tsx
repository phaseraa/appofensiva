import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { Flame, ChevronLeft, ChevronRight, Snowflake, Zap, Star, Target } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { toDateKey, todayKey, monthName, weekdayShort, dayOfMonth } from '@/lib/date';
import { MOOD_LABELS } from '@/lib/clove';
import { levelFromXp, XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';
import type { CloveMood } from '@/lib/types';
import { useAudioPlayer } from 'expo-audio';
import LottieView from 'lottie-react-native';
import meowSound from '@/assets/sounds/meow.mp3';

interface Cell {
  key: string;
  day: number;
  weekday: string;
  inMonth: boolean;
  complete: boolean;
  frozen: boolean;
  isToday: boolean;
  mood: CloveMood | null;
}

const MOOD_CELL_COLORS: Record<CloveMood, string> = {
  animated: '#FF9600',
  neutral: '#1CB0F6',
  angry: '#FF4B4B',
  furious: '#991B1B',
};

const CLOVE_TOP_TALK: Record<CloveMood, string> = {
  animated: 'MIÁU! Dia perfeito!',
  neutral: 'Dia em aberto... ainda dá!',
  angry: 'Tô brava com ontem, viu?',
  furious: 'GRRR! Devolva minha ofensiva!',
};

const MOOD_DOT_STYLES: Record<CloveMood, string> = {
  animated: '#FF9600',
  neutral: '#1CB0F6',
  angry: '#FF4B4B',
  furious: '#991B1B',
};

export default function CalendarioScreen() {
  const {
    data,
    loading,
    theme,
    cloveMood,
    moodStats,
    streak,
    activeHabits,
  } = useHabitData();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const player = useAudioPlayer(meowSound);

  const cells = useMemo<Cell[]>(() => {
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const start = new Date(year, month, 1 - startOffset);
    const today = todayKey();
    const result: Cell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = toDateKey(d);
      const record = data.history.find((r) => r.date === key);
      const complete =
        !!record && activeHabits.length > 0 && activeHabits.every((h) => record.completedHabitIds.includes(h.id));
      result.push({
        key,
        day: d.getDate(),
        weekday: weekdayShort(key),
        inMonth: d.getMonth() === month,
        complete,
        frozen: data.frozenDates.includes(key),
        isToday: key === today,
        mood: data.moodHistory[key] ?? null,
      });
    }
    return result;
  }, [year, month, data.history, activeHabits, data.frozenDates, data.moodHistory]);

  const completeCount = cells.filter((c) => c.complete).length;
  const frozenCount = cells.filter((c) => c.frozen).length;

  const selectedRecord = selectedDay ? data.history.find((r) => r.date === selectedDay) : undefined;
  const selectedDone = selectedRecord ? selectedRecord.completedHabitIds.length : 0;
  const selectedComplete =
    !!selectedRecord && activeHabits.length > 0 &&
    activeHabits.every((h) => selectedRecord.completedHabitIds.includes(h.id));
  const selectedMood: CloveMood | null = selectedDay ? data.moodHistory[selectedDay] ?? null : null;
  const selectedIsToday = selectedDay === todayKey();

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const petClove = () => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // som indisponível: segue sem áudio
    }
  };

  const selectedDateObj = selectedDay
    ? (() => {
        const [y, m, d] = selectedDay.split('-').map(Number);
        return new Date(y, m - 1, d);
      })()
    : null;

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: theme.text }]}>Central da Clove</Text>
        </View>

        {/* Clove no topo: fala conforme o humor + toque leve */}
        <Pressable onPress={petClove} style={styles.cloveHero}>
          <View style={styles.cloveBubbleWrap}>
            <View style={[styles.cloveBubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.cloveBubbleText, { color: theme.text }]}>{CLOVE_TOP_TALK[cloveMood]}</Text>
            </View>
          </View>
          <LottieView
            source={require('@/assets/animations/pookie.json')}
            autoPlay
            loop
            style={styles.cloveLottie}
          />
        </Pressable>

        {/* Calendário do mês, colorido pelo humor de cada dia */}
        <View style={styles.monthRow}>
          <Pressable hitSlop={8} onPress={prevMonth}>
            <ChevronLeft size={26} color={theme.blue} />
          </Pressable>
          <Text style={[styles.monthLabel, { color: theme.text }]}>
            {monthName(month)} de {year}
          </Text>
          <Pressable hitSlop={8} onPress={nextMonth}>
            <ChevronRight size={26} color={theme.blue} />
          </Pressable>
        </View>

        {loading ? null : (
          <View style={styles.gridWrap}>
            <View style={styles.weekRow}>
              {cells.slice(0, 7).map((c) => (
                <View key={`w-${c.key}`} style={styles.weekCell}>
                  <Text style={[styles.weekLabel, { color: theme.textMuted }]}>{c.weekday}</Text>
                </View>
              ))}
            </View>
            <View style={styles.grid}>
              {cells.map((cell) => {
                const moodColor = cell.mood ? MOOD_CELL_COLORS[cell.mood] : null;
                const selected = selectedDay === cell.key;
                return (
                  <Pressable
                    key={cell.key}
                    hitSlop={2}
                    onPress={() => setSelectedDay(selected ? null : cell.key)}
                    style={[
                      styles.cell,
                      moodColor && cell.inMonth && { backgroundColor: moodColor, borderRadius: 12 },
                      cell.complete && { backgroundColor: theme.orange, borderRadius: 12 },
                      cell.frozen && !cell.complete && !moodColor && { backgroundColor: theme.blueSoft, borderRadius: 12 },
                      cell.isToday && !cell.complete && !moodColor && { borderWidth: 2, borderColor: theme.blue, borderRadius: 12 },
                      selected && { borderWidth: 2, borderColor: theme.primary, borderRadius: 12 },
                    ]}
                  >
                    {cell.complete ? (
                      <Flame size={20} color={theme.onPrimary} fill={theme.onPrimary} />
                    ) : cell.frozen && !moodColor ? (
                      <Snowflake size={18} color={theme.blue} />
                    ) : (
                      <Text
                        style={[
                          styles.cellText,
                          { color: theme.text },
                          !cell.inMonth && { color: theme.track },
                          moodColor && { color: '#FFFFFF' },
                          cell.isToday && !moodColor && { color: theme.blue },
                        ]}
                      >
                        {cell.day}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Resumo do dia tocado */}
            {selectedDay && (
              <View style={[styles.daySummary, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <Text style={[styles.daySummaryTitle, { color: theme.text }]}>
                  {selectedIsToday ? 'Hoje' : `${dayOfMonth(selectedDay)} de ${selectedDateObj ? monthName(selectedDateObj.getMonth()) : ''}`}
                </Text>
                {activeHabits.length === 0 ? (
                  <Text style={[styles.daySummaryLine, { color: theme.textMuted }]}>Nenhuma meta ativa nesse dia.</Text>
                ) : (
                  <>
                    <Text style={[styles.daySummaryLine, { color: theme.text }]}>
                      Metas feitas: {selectedDone}/{activeHabits.length}
                    </Text>
                    <Text style={[styles.daySummaryLine, { color: theme.text }]}>
                      XP do dia: {selectedComplete ? activeHabits.length * XP_PER_TASK + XP_DAY_BONUS : selectedDone * XP_PER_TASK}
                    </Text>
                    <Text style={[styles.daySummaryLine, { color: selectedComplete ? theme.orange : theme.textMuted }]}>
                      {selectedComplete
                        ? 'Dia fechado com chave de ouro!'
                        : selectedIsToday
                          ? 'Dia ainda em aberto — dá tempo!'
                          : 'Dia não fechado.'}
                    </Text>
                  </>
                )}
                {selectedMood && (
                  <View style={styles.moodRow}>
                    <View style={[styles.moodDot, { backgroundColor: MOOD_DOT_STYLES[selectedMood] }]} />
                    <Text style={[styles.daySummaryLine, { color: theme.textMuted }]}>
                      Humor da Clove: {MOOD_LABELS[selectedMood]}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View style={styles.legend}>
              <Flame size={16} color={theme.orange} fill={theme.orange} />
              <Text style={[styles.legendText, { color: theme.textMuted }]}>
                {completeCount === 0
                  ? 'Dias com todas as metas concluídas aparecem com chama'
                  : `${completeCount} ${completeCount === 1 ? 'dia perfeito' : 'dias perfeitos'} neste mês`}
              </Text>
            </View>
            {frozenCount > 0 && (
              <View style={styles.legend}>
                <Snowflake size={16} color={theme.blue} />
                <Text style={[styles.legendText, { color: theme.textMuted }]}>
                  {frozenCount} {frozenCount === 1 ? 'dia protegido' : 'dias protegidos'} por bloqueio de ofensiva
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Histórico de humor */}
        <View style={[styles.section, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Humor da Clove</Text>
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Flame size={18} color={theme.orange} fill={theme.orange} />
              <Text style={[styles.statValue, { color: theme.text }]}>{moodStats.animatedStreak}d</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>dias animada</Text>
            </View>
            <View style={styles.statBox}>
              <Star size={18} color={theme.yellow} fill={theme.yellow} />
              <Text style={[styles.statValue, { color: theme.text }]}>{moodStats.bestStreak}d</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>recorde</Text>
            </View>
          </View>
          <View style={styles.recentRow}>
            {moodStats.recent.map((r) => (
              <View key={r.date} style={styles.recentDay}>
                <View
                  style={[
                    styles.recentDot,
                    { backgroundColor: r.mood ? MOOD_DOT_STYLES[r.mood] : theme.track },
                  ]}
                />
                <Text style={[styles.recentLabel, { color: theme.textMuted }]}>
                  {weekdayShort(r.date)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Resumo compacto do perfil */}
        <View style={[styles.section, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <View style={styles.profileRow}>
            <View style={[styles.avatarBox, { backgroundColor: theme.primarySoft }]}>
              <Text style={styles.avatar}>{data.profile.avatar}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.text }]}>{data.profile.name}</Text>
              <Text style={[styles.profileMeta, { color: theme.textMuted }]}>@{data.profile.username}</Text>
            </View>
            <View style={styles.profileStats}>
              <View style={styles.profileStat}>
                <Zap size={18} color={theme.yellow} fill={theme.yellow} />
                <Text style={[styles.profileStatText, { color: theme.text }]}>{data.xp}</Text>
              </View>
              <View style={styles.profileStat}>
                <Star size={18} color={theme.orange} fill={theme.orange} />
                <Text style={[styles.profileStatText, { color: theme.text }]}>{levelFromXp(data.xp)}</Text>
              </View>
              <View style={styles.profileStat}>
                <Flame size={18} color={theme.red} fill={theme.red} />
                <Text style={[styles.profileStatText, { color: theme.text }]}>{streak}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Marcos de recompensa (Loja/Rank futuros) */}
        <View style={[styles.section, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Marcos da Clove</Text>
          {[
            { label: '3 dias animada seguidos', done: moodStats.bestStreak >= 3, reward: 'Emblema Chama Jovem' },
            { label: '7 dias animada seguidos', done: moodStats.bestStreak >= 7, reward: 'Emblema Semana Felina' },
            { label: '30 dias animada seguidos', done: moodStats.bestStreak >= 30, reward: 'Emblema Mês de Leão' },
          ].map((m) => (
            <View key={m.label} style={styles.milestone}>
              <View
                style={[
                  styles.milestoneDot,
                  { backgroundColor: m.done ? theme.orange : theme.track },
                ]}
              />
              <View style={styles.milestoneTextWrap}>
                <Text style={[styles.milestoneLabel, { color: theme.text }]}>{m.label}</Text>
                <Text style={[styles.milestoneReward, { color: theme.textMuted }]}>{m.reward}</Text>
              </View>
              <Target size={18} color={m.done ? theme.orange : theme.textMuted} />
            </View>
          ))}
          <Text style={[styles.milestoneNote, { color: theme.textMuted }]}>
            Em breve: resgate os emblemas na Loja e suba no Rank com a Clove.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingBottom: 32,
  },
  titleWrap: {
    paddingHorizontal: 16,
    marginTop: 56,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 26,
  },
  cloveHero: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  cloveBubbleWrap: {
    alignItems: 'center',
  },
  cloveBubble: {
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 10,
    maxWidth: 260,
  },
  cloveBubbleText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  cloveLottie: {
    width: 120,
    height: 120,
    marginTop: -10,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  monthLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 17,
  },
  gridWrap: {
    padding: 16,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  daySummary: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  daySummaryTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 15,
    marginBottom: 2,
  },
  daySummaryLine: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  moodDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    justifyContent: 'center',
  },
  legendText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
    flexShrink: 1,
  },
  section: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
    marginBottom: 10,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 18,
  },
  statLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
  },
  recentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  recentDay: {
    alignItems: 'center',
    gap: 4,
  },
  recentDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  recentLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    fontSize: 24,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
  },
  profileMeta: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
  },
  profileStats: {
    flexDirection: 'row',
    gap: 10,
  },
  profileStat: {
    alignItems: 'center',
    gap: 2,
  },
  profileStatText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
  },
  milestone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  milestoneDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  milestoneTextWrap: {
    flex: 1,
  },
  milestoneLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  milestoneReward: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
  },
  milestoneNote: {
    fontFamily: 'Inter-Italic',
    fontSize: 12,
    marginTop: 8,
  },
});
