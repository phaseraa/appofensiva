import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, ImageBackground, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { Plus, Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { useTabTransition } from '@/hooks/useTabTransition';
import { AppHeader } from '@/components/AppHeader';
import { SettingsModal } from '@/components/SettingsModal';
import { HabitPath, buildPathEntries } from '@/components/HabitPath';
import { CatMascot, type CatMood } from '@/components/CatMascot';
import { ConfirmCompleteModal } from '@/components/ConfirmCompleteModal';
import { CelebrationModal } from '@/components/CelebrationModal';
import { OnboardingModal } from '@/components/OnboardingModal';
import { OnboardingTutorial, readTutorialSeen } from '@/components/OnboardingTutorial';
import { XP_PER_TASK, XP_DAY_BONUS, XP_PER_CHEST } from '@/lib/types';
import type { Habit } from '@/lib/types';
import { useWallpaper } from '@/hooks/useWallpaperPreference';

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
    isDark,
    cloveMood,
  } = useHabitData();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorialVisible, setTutorialVisible] = useState(false);
  const [tutorialSeen, setTutorialSeen] = useState(true);

  // Tutorial de primeira vez: roda logo após o onboarding (data.onboarded
  // vira true) ou, para quem já cadastrou metas antes, na primeira visita.
  useEffect(() => {
    if (loading || !data.onboarded) return;
    readTutorialSeen().then((seen) => {
      setTutorialSeen(seen);
      if (!seen) setTutorialVisible(true);
    });
  }, [loading, data.onboarded]);

  const [pendingHabit, setPendingHabit] = useState<Habit | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [confettiVisible, setConfettiVisible] = useState(false);
  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [chestReward, setChestReward] = useState(false);
  const [pathHeight, setPathHeight] = useState(0);
  // Incrementado ao concluir meta ou resgatar presente: deixa a Clove feliz por um tempo.
  const [celebratePulse, setCelebratePulse] = useState(0);
  // Incrementado ao usar o Passe de Ajuste: a Clove fica brava por um tempo.
  const [angryPulse, setAngryPulse] = useState(0);
  // Observa o selamento do caminho da semana (rascunho → travado): Clove comemora.
  const prevWeekPathStatusRef = useRef(weekPathStatus);
  useEffect(() => {
    if (weekPathStatus === 'locked' && prevWeekPathStatusRef.current !== 'locked') {
      setCelebratePulse((p) => p + 1);
    }
    prevWeekPathStatusRef.current = weekPathStatus;
  }, [weekPathStatus]);
  // Observa o consumo do Passe de Ajuste: a Clove fica brava.
  const prevAdjustPassRef = useRef(adjustPassUsed);
  useEffect(() => {
    if (adjustPassUsed && !prevAdjustPassRef.current) {
      setAngryPulse((p) => p + 1);
    }
    prevAdjustPassRef.current = adjustPassUsed;
  }, [adjustPassUsed]);
  const { wallpaper, scrimIntensity } = useWallpaper();
  const { transitionStyle } = useTabTransition('index', 0);
  const themeBackground = isDark ? '#131F24' : '#FFFFFF';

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

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    };
  }, []);

  // Depois que o modal fecha com o dia completo, um confete suave permanece
  // na tela Hoje por alguns segundos.
  const handleCelebrationClose = () => {
    setCelebrate(false);
    if (!dayComplete) return;
    setConfettiVisible(true);
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    confettiTimerRef.current = setTimeout(() => setConfettiVisible(false), 5000);
  };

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
    : cloveMood === 'angry' || cloveMood === 'furious'
      ? 'worried'
      : streak > 0 && !streakGuaranteed
        ? 'worried'
        : 'idle';

  const lightGradient = ['#EAF3FF', '#DCEBFB', '#CFE3F8', '#C3DCF6'] as const;
  const darkGradient = ['#0B1026', '#1A1B3A', '#241B3D', '#2A1F4A'] as const;
  const gradientColors: readonly [string, string, string, string] = isDark ? darkGradient : lightGradient;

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
      ) : (
        <LinearGradient
          style={StyleSheet.absoluteFill}
          colors={gradientColors}
          locations={[0, 0.38, 0.72, 1]}
        />
      )}
    </View>
  );

  return (
    <Animated.View style={[styles.safe, { backgroundColor: theme.background }, transitionStyle]}>
      {background}
      <View style={styles.contentLayer}>
        <AppHeader onOpenSettings={() => setSettingsOpen(true)} />

        {loading ? null : activeHabits.length === 0 ? (
          <EmptyState theme={theme} />
        ) : (
          <View style={styles.pathWrap}>
            {confettiVisible ? (
              <Animated.View
                pointerEvents="none"
                entering={FadeIn.duration(400)}
                exiting={FadeOut.duration(800)}
                style={styles.confettiOverlay}
              >
                <LottieView
                  source={require('@/assets/animations/Confetti.json')}
                  autoPlay
                  loop={false}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            ) : null}
            <Animated.View entering={FadeIn.delay(80)} style={StyleSheet.absoluteFill}>
              <HabitPath
                entries={entries}
                theme={theme}
                isDark={isDark}
                isChestOpen={isChestOpen}
                openChest={(key) => {
                  openChest(key);
                  setChestReward(true);
                  setCelebratePulse((p) => p + 1);
                }}
                requestComplete={(id) => {
                  const habit = activeHabits.find((h) => h.id === id);
                  if (habit) setPendingHabit(habit);
                }}
              />
            </Animated.View>
            <View pointerEvents="box-none" style={styles.mascotOverlay} onLayout={(e) => setPathHeight(e.nativeEvent.layout.height)}>
              <CatMascot
                mood={catMood}
                theme={theme}
                containerHeight={pathHeight}
                cloveMood={cloveMood}
                celebratePulse={celebratePulse}
              />
            </View>
          </View>
        )}
      </View>

      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onReplayTutorial={() => {
          setSettingsOpen(false);
          setTutorialVisible(true);
        }}
      />

      <ConfirmCompleteModal
        visible={pendingHabit !== null}
        habitName={pendingHabit?.name ?? ''}
        theme={theme}
        onConfirm={() => {
          if (pendingHabit) {
            completeHabit(pendingHabit.id);
            setCelebratePulse((p) => p + 1);
          }
          setPendingHabit(null);
        }}
        onCancel={() => setPendingHabit(null)}
      />

      <Modal visible={chestReward} transparent animationType="fade">
        <Pressable
          style={[styles.rewardBackdrop, { backgroundColor: theme.overlay }]}
          onPress={() => setChestReward(false)}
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
            <Text style={[styles.rewardTitle, { color: theme.text }]}>Presente resgatado!</Text>
            <Text style={[styles.rewardXp, { color: theme.orange }]}>+{XP_PER_CHEST} XP · +{XP_PER_CHEST} moedas</Text>
            <Pressable
              style={[styles.rewardButton, { backgroundColor: theme.primary }]}
              onPress={() => setChestReward(false)}
            >
              <Text style={[styles.rewardButtonText, { color: theme.onPrimary }]}>Legal!</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <CelebrationModal
        visible={celebrate}
        onClose={handleCelebrationClose}
        theme={theme}
        streak={streak}
        xpGained={activeHabits.length * XP_PER_TASK + XP_DAY_BONUS}
        taskCount={activeHabits.length}
      />

      <OnboardingModal />

      <OnboardingTutorial
        visible={tutorialVisible}
        onFinish={() => {
          setTutorialVisible(false);
          setTutorialSeen(true);
        }}
      />
    </Animated.View>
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
    zIndex: 20,
    elevation: 20,
  },
  confettiOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 30,
    elevation: 12,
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
    fontSize: 18,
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
  mascotOverlay: {
    position: 'absolute',
    // Clove (80px) cabe limpa abaixo da barra amarela de progresso.
    top: 68,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
    elevation: 20,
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
