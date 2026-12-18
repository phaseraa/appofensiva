import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import { Plus, Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { AppHeader } from '@/components/AppHeader';
import { SettingsModal } from '@/components/SettingsModal';
import { HabitPath, buildPathEntries } from '@/components/HabitPath';
import { CatMascot, type CatMood } from '@/components/CatMascot';
import { ConfirmCompleteModal } from '@/components/ConfirmCompleteModal';
import { CelebrationModal } from '@/components/CelebrationModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import { XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';
import type { Habit } from '@/lib/types';

export default function HojeScreen() {
  const {
    data,
    loading,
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
  } = useHabitData();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pendingHabit, setPendingHabit] = useState<Habit | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const isFocused = useIsFocused();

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

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const handleRequestComplete = useCallback(
    (id: string) => {
      const habit = activeHabits.find((h) => h.id === id);
      if (habit) setPendingHabit(habit);
    },
    [activeHabits]
  );
  const handleConfirm = useCallback(() => {
    if (pendingHabit) completeHabit(pendingHabit.id);
    setPendingHabit(null);
  }, [pendingHabit, completeHabit]);
  const handleCancel = useCallback(() => setPendingHabit(null), []);
  const closeCelebrate = useCallback(() => setCelebrate(false), []);

  const entries = useMemo(
    () =>
      buildPathEntries(
        activeHabits,
        todayRecord?.completedHabitIds ?? [],
        dayComplete
      ),
    [activeHabits, todayRecord, dayComplete]
  );

  const catMood: CatMood = dayComplete
    ? 'celebrating'
    : streak > 0 && !streakGuaranteed
      ? 'worried'
      : 'idle';

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <View pointerEvents="none" style={styles.lottieBackground}>
        {isFocused && (
          <LottieView
            source={require('@/assets/animations/gatofundo.json')}
            autoPlay
            renderMode="HARDWARE"
            loop
            resizeMode="cover"
            style={{ flex: 1, opacity: 0.3 }}
          />
        )}
      </View>
      <View style={styles.contentLayer}>
        <AppHeader onOpenSettings={openSettings} />

        {loading ? null : activeHabits.length === 0 ? (
          <EmptyState theme={theme} />
        ) : (
          <View style={styles.pathWrap}>
            <Animated.View entering={FadeIn.delay(80)} style={StyleSheet.absoluteFill}>
              <HabitPath
                entries={entries}
                theme={theme}
                isChestOpen={isChestOpen}
                openChest={openChest}
                requestComplete={handleRequestComplete}
              />
            </Animated.View>
            <View pointerEvents="box-none" style={styles.mascotOverlay}>
              <CatMascot mood={catMood} theme={theme} />
            </View>
          </View>
        )}
      </View>

      <SettingsModal visible={settingsOpen} onClose={closeSettings} />

      <ConfirmCompleteModal
        visible={pendingHabit !== null}
        habitName={pendingHabit?.name ?? ''}
        theme={theme}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />

      <CelebrationModal
        visible={celebrate}
        onClose={closeCelebrate}
        theme={theme}
        streak={streak}
        xpGained={activeHabits.length * XP_PER_TASK + XP_DAY_BONUS}
        taskCount={activeHabits.length}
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
        renderMode="HARDWARE"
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
  pathWrap: {
    flex: 1,
  },
  mascotOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 2,
  },
  emptyCat: {
    width: 180,
    height: 180,
    marginBottom: -16,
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
