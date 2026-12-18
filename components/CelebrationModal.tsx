import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Flame, Zap } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { XP_DAY_BONUS, XP_PER_TASK } from '@/lib/types';

interface CelebrationModalProps {
  visible: boolean;
  onClose: () => void;
  theme: ThemeColors;
  streak: number;
  xpGained: number;
  taskCount: number;
}

export function CelebrationModal({
  visible,
  onClose,
  theme,
  streak,
  xpGained,
  taskCount,
}: CelebrationModalProps) {
  const pulse = useSharedValue(1);
  const glow = useSharedValue(0.7);

  useEffect(() => {
    if (visible) {
      pulse.value = withRepeat(withSpring(1.18, { damping: 8, stiffness: 90 }), -1, true);
      glow.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    }
  }, [visible, pulse, glow]);

  const fireStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  if (!visible) return null;

  return (
    <Modal visible transparent statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <Animated.View
          style={[
            styles.glowWrap,
            glowStyle,
          ]}
        >
          <Animated.View style={[styles.fire, fireStyle]}>
            <Flame size={96} color={theme.orange} fill={theme.orange} />
          </Animated.View>
        </Animated.View>

        <Animated.View
          style={[styles.card, { backgroundColor: theme.card }]}
        >
          <Text style={[styles.title, { color: theme.primary }]}>PARABÉNS!</Text>
          <Text style={[styles.subtitle, { color: theme.text }]}>
            TAREFAS CONCLUÍDAS COM SUCESSO!
          </Text>

          <LottieView
            source={require('@/assets/animations/gatoatemais.json')}
            autoPlay
            loop
            style={styles.catWave}
          />

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.orangeSoft }]}>
              <Flame size={22} color={theme.orange} />
              <Text style={[styles.statValue, { color: theme.text }]}>Ofensiva</Text>
              <Text style={[styles.statNumber, { color: theme.orange }]}>{streak} dia(s)</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.primarySoft }]}>
              <Zap size={22} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.text }]}>XP no dia</Text>
              <Text style={[styles.statNumber, { color: theme.primaryDark }]}>
                +{xpGained} XP
              </Text>
            </View>
          </View>

          <Text style={[styles.detail, { color: theme.textMuted }]}>
            {taskCount} meta{taskCount !== 1 ? 's' : ''} concluída{taskCount !== 1 ? 's' : ''} ·{' '}
            +{XP_PER_TASK} XP por tarefa · +{XP_DAY_BONUS} XP bônus do dia
          </Text>

          <Pressable
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={onClose}
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>CONTINUAR!</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  glowWrap: {
    marginBottom: -20,
  },
  fire: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  catWave: {
    width: 140,
    height: 140,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 34,
    letterSpacing: 1,
  },
  subtitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 6,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  statNumber: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 18,
  },
  detail: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  button: {
    alignSelf: 'stretch',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
});
