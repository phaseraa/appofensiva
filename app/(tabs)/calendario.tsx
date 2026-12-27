import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { Flame, Shield, Snowflake, Zap, Star, Target, CircleDollarSign, Trophy } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { todayKey, weekdayShort } from '@/lib/date';
import { MOOD_LABELS } from '@/lib/clove';
import { levelFromXp, XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';
import type { CloveMood } from '@/lib/types';
import { useAudioPlayer } from 'expo-audio';
import LottieView from 'lottie-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import meowSound from '@/assets/sounds/meow.mp3';
import { useTabTransition } from '@/hooks/useTabTransition';

const MOOD_DOT_STYLES: Record<CloveMood, string> = {
  animated: '#FF6B4A',
  neutral: '#1CB0F6',
  angry: '#FF3B30',
  furious: '#991B1B',
};

const CLOVE_TOP_TALK: Record<CloveMood, string> = {
  animated: 'MIÁU! Dia perfeito!',
  neutral: 'Dia em aberto... ainda dá!',
  angry: 'Tô brava com ontem, viu?',
  furious: 'GRRR! Devolva minha ofensiva!',
};

export default function CalendarioScreen() {
  const {
    data,
    loading,
    theme,
    cloveMood,
    moodStats,
    streak,
    streakGuaranteed,
    dayComplete,
    completedCount,
    activeHabits,
  } = useHabitData();
  const player = useAudioPlayer(meowSound);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const { transitionStyle } = useTabTransition('calendario', 1);

  const petClove = () => {
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // som indisponível: segue sem áudio
    }
  };

  const today = todayKey();
  const xpHoje = dayComplete
    ? activeHabits.length * XP_PER_TASK + XP_DAY_BONUS
    : completedCount * XP_PER_TASK;
  const coinsHoje = dayComplete ? activeHabits.length + 10 : completedCount;

  const dayStatus = dayComplete
    ? { title: 'Dia fechado com chave de ouro!', sub: 'Todas as metas de hoje concluídas.', color: theme.orange, icon: 'flame' as const }
    : activeHabits.length === 0
      ? { title: 'Nenhuma meta ativa', sub: 'Crie metas na aba Hoje para começar a ofensiva.', color: theme.blue, icon: 'snow' as const }
      : { title: 'Dia em aberto', sub: `${completedCount}/${activeHabits.length} metas feitas — dá tempo!`, color: theme.blue, icon: 'target' as const };

  const last7 = moodStats.recent;
  const selectedInfo = selectedDay ? last7.find((r) => r.date === selectedDay) : null;
  const selectedShielded = selectedInfo ? data.frozenDates.includes(selectedInfo.date) && !selectedInfo.mood : false;
  const selectedDateLabel = selectedInfo
    ? selectedInfo.date === today
      ? 'Hoje'
      : weekdayShort(selectedInfo.date)
    : '';

  return (
    <Animated.View style={[styles.safe, { backgroundColor: theme.background }, transitionStyle]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.titleWrap}>
          <Text style={[styles.title, { color: theme.text }]}>Central da Clove</Text>
        </View>

        {/* Destaque grande de ofensiva + badge/status da Clove */}
        <Animated.View
          entering={FadeInDown.duration(350)}
          style={[
            styles.hero,
            {
              backgroundColor: theme.primary,
              shadowColor: '#000',
              shadowOpacity: 0.18,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
              elevation: 8,
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View style={styles.flameWrap}>
              <Flame size={64} color={streak > 0 ? '#FF4B4B' : '#9CA3AF'} fill={streak > 0 ? theme.yellow : 'transparent'} />
            </View>
            <View style={styles.heroNumbers}>
              <Text style={[styles.streakNumber, { color: '#FFFFFF' }]}>{streak}</Text>
              <Text style={[styles.streakLabel, { color: 'rgba(255,255,255,0.85)' }]}>
                {streak === 1 ? 'dia de ofensiva' : 'dias de ofensiva'}
              </Text>
            </View>
          </View>
          <View style={styles.heroMoodRow}>
            <Pressable onPress={petClove} hitSlop={8} style={styles.avatarBox}>
              <LottieView
                source={require('@/assets/animations/pookie.json')}
                autoPlay
                loop
                style={styles.cloveLottie}
              />
            </Pressable>
            <View style={styles.moodInfo}>
              <View
                style={[
                  styles.moodBadge,
                  { backgroundColor: MOOD_DOT_STYLES[cloveMood] },
                ]}
              >
                <Text style={styles.moodBadgeText}>Humor: {MOOD_LABELS[cloveMood]}</Text>
              </View>
              <Text style={[styles.cloveTalk, { color: 'rgba(255,255,255,0.95)' }]}>
                {CLOVE_TOP_TALK[cloveMood]}
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.petHint}>
          <Text style={[styles.petHintText, { color: theme.textMuted }]}>
            Toque na Clove para fazer carinho
          </Text>
        </View>

        {/* Card de ação/status do dia */}
        <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <View style={styles.dayStatusRow}>
            <View
              style={[
                styles.dayStatusIcon,
                { backgroundColor: dayStatus.icon === 'flame' ? theme.orange : theme.blueSoft },
              ]}
            >
              {dayStatus.icon === 'flame' ? (
                <Flame size={22} color="#FFFFFF" fill="#FFFFFF" />
              ) : dayStatus.icon === 'snow' ? (
                <Snowflake size={22} color={theme.blue} />
              ) : (
                <Target size={22} color={theme.blue} />
              )}
            </View>
            <View style={styles.dayStatusTextWrap}>
              <Text style={[styles.dayStatusTitle, { color: theme.text }]}>{dayStatus.title}</Text>
              <Text style={[styles.dayStatusSub, { color: theme.textMuted }]}>{dayStatus.sub}</Text>
            </View>
          </View>

          {/* Mini-faixa dos últimos 7 dias */}
          <View style={styles.weekStrip}>
            {last7.map((r, i) => {
              const isToday = r.date === today;
              const animated = r.mood === 'animated';
              const shielded = data.frozenDates.includes(r.date) && !r.mood;
              return (
                <Pressable
                  key={r.date}
                  hitSlop={6}
                  onPress={() => setSelectedDay(selectedDay === r.date ? null : r.date)}
                  style={styles.weekDay}
                >
                  {shielded ? (
                    <View
                      style={[
                        styles.weekPill,
                        { backgroundColor: theme.blueSoft, borderColor: theme.blue },
                        isToday && { borderWidth: 2 },
                      ]}
                    >
                      <Shield size={14} color={theme.blue} fill={theme.blue} />
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.weekDot,
                        { backgroundColor: r.mood ? MOOD_DOT_STYLES[r.mood] : theme.track },
                        animated && { backgroundColor: theme.orange },
                        isToday && { borderWidth: 2, borderColor: theme.primary },
                      ]}
                    >
                      {animated && <Flame size={12} color="#FFFFFF" fill="#FFFFFF" />}
                    </View>
                  )}
                  <Text
                    style={[
                      styles.weekLabel,
                      { color: theme.textMuted },
                      isToday && { color: theme.text, fontFamily: 'Inter-ExtraBold' },
                    ]}
                  >
                    {i === 6 ? 'Hoje' : weekdayShort(r.date)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {selectedInfo && (
            <Text style={[styles.dayNote, { color: theme.textMuted }]}>
              {selectedShielded
                ? `${selectedDateLabel}: o Escudo da Clove protegeu sua ofensiva neste dia.`
                : selectedInfo.mood
                  ? `${selectedDateLabel}: Clove ficou ${MOOD_LABELS[selectedInfo.mood].toLowerCase()}.`
                  : `${selectedDateLabel}: dia registrado pela Clove.`}
            </Text>
          )}
        </View>

        {/* Resumo compacto: XP, moedas, recorde */}
        {loading ? null : (
          <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Resumo</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Zap size={20} color={theme.yellow} fill={theme.yellow} />
                <Text style={[styles.summaryValue, { color: theme.text }]}>{data.xp}</Text>
                <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>XP total</Text>
              </View>
              <View style={styles.summaryItem}>
                <CircleDollarSign size={20} color={theme.yellow} fill={theme.yellow} />
                <Text style={[styles.summaryValue, { color: theme.text }]}>{data.cloveCoins}</Text>
                <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>Clove Coins</Text>
              </View>
              <View style={styles.summaryItem}>
                <Star size={20} color={theme.orange} fill={theme.orange} />
                <Text style={[styles.summaryValue, { color: theme.text }]}>{levelFromXp(data.xp)}</Text>
                <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>Nível</Text>
              </View>
            </View>
            <View style={styles.xpHojeRow}>
              <Text style={[styles.xpHojeText, { color: theme.textMuted }]}>
                XP de hoje: <Text style={{ color: theme.text, fontFamily: 'Inter-ExtraBold' }}>{xpHoje}</Text>
              </Text>
              <View style={styles.recordRow}>
                <Trophy size={16} color={theme.yellow} fill={theme.yellow} />
                <Text style={[styles.xpHojeText, { color: theme.textMuted }]}>
                  {' '}Recorde animada: <Text style={{ color: theme.text, fontFamily: 'Inter-ExtraBold' }}>{moodStats.bestStreak}d</Text>
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Perfil compacto */}
        <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
          <View style={styles.profileRow}>
            <View style={[styles.avatarBigBox, { backgroundColor: theme.primarySoft }]}>
              <Text style={styles.avatarBig}>{data.profile.avatar}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: theme.text }]}>{data.profile.name}</Text>
              <Text style={[styles.profileMeta, { color: theme.textMuted }]}>@{data.profile.username}</Text>
            </View>
            <View style={styles.profileStat}>
              <Flame size={18} color={theme.red} fill={theme.red} />
              <Text style={[styles.profileStatText, { color: theme.text }]}>{streak}</Text>
            </View>
          </View>
        </View>

        {/* Marcos de recompensa (Loja/Rank futuros) */}
        <View style={[styles.card, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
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

        {streakGuaranteed && !dayComplete && activeHabits.length > 0 && (
          <Text style={[styles.streakNote, { color: theme.textMuted }]}>
            Sua ofensiva de {streak} dias segue garantida até o fim de hoje.
          </Text>
        )}
      </ScrollView>
    </Animated.View>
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
    alignItems: 'center',
    marginTop: 56,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 26,
  },
  hero: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 24,
    padding: 20,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  flameWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroNumbers: {
    flex: 1,
  },
  streakNumber: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 44,
    lineHeight: 50,
  },
  streakLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  heroMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.25)',
  },
  avatarBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cloveLottie: {
    width: 60,
    height: 60,
  },
  moodInfo: {
    flex: 1,
    gap: 6,
  },
  moodBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  moodBadgeText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 11,
    color: '#FFFFFF',
  },
  cloveTalk: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },
  petHint: {
    alignItems: 'center',
    marginTop: 6,
  },
  petHintText: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
  },
  card: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
    marginBottom: 10,
  },
  dayStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayStatusIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayStatusTextWrap: {
    flex: 1,
  },
  dayStatusTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 15,
  },
  dayStatusSub: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.2)',
  },
  weekDay: {
    alignItems: 'center',
    gap: 4,
  },
  weekPill: {
    width: 30,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNote: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
    textAlign: 'center',
  },
  weekDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 11,
  },
  summaryRow: {
    flexDirection: 'row',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryValue: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 18,
  },
  summaryLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: 11,
  },
  xpHojeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.2)',
  },
  xpHojeText: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBigBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBig: {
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
  profileStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  profileStatText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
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
  streakNote: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 24,
  },
});
