import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Plus, Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { AppHeader } from '@/components/AppHeader';
import { SettingsModal } from '@/components/SettingsModal';
import { HabitPath, buildPathEntries } from '@/components/HabitPath';
import { CatMascot, type CatMood } from '@/components/CatMascot';
import { ConfirmCompleteModal } from '@/components/ConfirmCompleteModal';
import { CelebrationModal } from '@/components/CelebrationModal';
import { DailyRewardModal } from '@/components/DailyRewardModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import { XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';
import { darkColors } from '@/lib/theme';
import type { Habit } from '@/lib/types';

export default function HojeScreen() {
  const {
    data,
    loading,
    today,
    theme,
    streak,
    streakGuaranteed,
    dayComplete,
    completedCount,
    activeHabits,
    progress,
    todayRecord,
    isChestOpen,
    openChest,
    completeHabit,
    claimDailyReward,
  } = useHabitData();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingHabit, setPendingHabit] = useState<Habit | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [rewardOpen, setRewardOpen] = useState(false);

  // Quando o dia fecha (última tarefa confirmada), dispara a comemoração.
  // Apenas transições durante a sessão comemoram: reabrir o app com o dia
  // já completo não exibe o modal de novo.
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

  // Recompensa diária: aparece na primeira abertura da tela Hoje a cada dia,
  // depois que o carregamento termina e o onboarding já foi concluído.
  const rewardCheckedRef = useRef(false);
  useEffect(() => {
    if (loading || rewardCheckedRef.current) return;
    rewardCheckedRef.current = true;
    if (!data.onboarded) return;
    if (data.lastRewardDate === today) return;
    setRewardOpen(true);
    claimDailyReward();
  }, [loading, data.onboarded, data.lastRewardDate, today, claimDailyReward]);

  const entries = useMemo(
    () =>
      buildPathEntries(
        activeHabits,
        todayRecord?.completedHabitIds ?? [],
        dayComplete
      ),
    [activeHabits, todayRecord, dayComplete]
  );

  const isDark = theme.background === darkColors.background;
  const catMood: CatMood = dayComplete
    ? 'celebrating'
    : streak > 0 && !streakGuaranteed
      ? 'worried'
      : 'idle';

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <View pointerEvents="none" style={styles.lottieBackground}>
        <LottieView
          source={require('@/assets/animations/gatofundo.json')}
          autoPlay
          loop
          resizeMode="cover"
          style={{ flex: 1, opacity: 0.3 }}
        />
      </View>
      <View style={styles.contentLayer}>
        <AppHeader onOpenSettings={() => setSettingsOpen(true)} />

        <View style={styles.freezeStrip}>
          <Snowflake size={14} color={data.freezes > 0 ? theme.blue : theme.track} />
          <Text style={[styles.freezeText, { color: theme.textMuted }]}>{data.freezes}</Text>
          <Text style={[styles.freezeXp, { color: theme.textMuted }]}>
            · +{XP_PER_TASK} XP por tarefa
          </Text>
        </View>

      {loading ? null : activeHabits.length === 0 ? (
        <EmptyState theme={theme} />
      ) : (
        <View style={styles.body}>
          <Animated.View entering={FadeIn.delay(80)} style={styles.scrollWrap}>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <HabitPath
                entries={entries}
                theme={theme}
                isChestOpen={isChestOpen}
                openChest={openChest}
                requestComplete={(id) => {
                  const habit = activeHabits.find((h) => h.id === id);
                  if (habit) setPendingHabit(habit);
                }}
              />
            </ScrollView>
          </Animated.View>
          <View pointerEvents="none" style={styles.mascotFloat}>
            <View style={[styles.mascotCard, { borderColor: theme.border }]}>
              <BlurView
                intensity={isDark ? 60 : 55}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              <CatMascot mood={catMood} theme={theme} completedCount={completedCount} />
            </View>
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

      <CelebrationModal
        visible={celebrate}
        onClose={() => setCelebrate(false)}
        theme={theme}
        streak={streak}
        xpGained={activeHabits.length * XP_PER_TASK + XP_DAY_BONUS}
        taskCount={activeHabits.length}
      />

      <DailyRewardModal
        visible={rewardOpen}
        onClose={() => setRewardOpen(false)}
        theme={theme}
        streak={streak}
      />

      <OnboardingModal />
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
  lottieBackground: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  contentLayer: {
    flex: 1,
    zIndex: 1,
  },
  freezeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  freezeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
  },
  freezeXp: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
  },
  body: {
    flex: 1,
  },
  scrollWrap: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 170,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  mascotFloat: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  mascotCard: {
    borderRadius: 26,
    borderWidth: 1.5,
    overflow: 'hidden',
    paddingVertical: 8,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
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
