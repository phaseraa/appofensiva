import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withDelay,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Zap } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { XP_PER_CHEST } from '@/lib/types';

interface ChestNodeProps {
  sway: number;
  opened: boolean;
  canOpen: boolean;
  theme: ThemeColors;
  onOpen: () => void;
}

export function ChestNode({ sway, opened, canOpen, theme, onOpen }: ChestNodeProps) {
  const scale = useSharedValue(1);
  const press = useSharedValue(0);

  useEffect(() => {
    if (opened) {
      scale.value = withSequence(withSpring(1.3), withDelay(60, withSpring(1)));
    }
  }, [opened, scale]);

  // Brilho suave (leve pulso) enquanto o baú está disponível para abrir.
  const glow = useSharedValue(0);
  useEffect(() => {
    if (canOpen) {
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800, easing: Easing.out(Easing.ease) }),
          withTiming(0, { duration: 800, easing: Easing.in(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      glow.value = 0;
    }
  }, [canOpen, glow]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * glow.value,
    transform: [{ scale: 1 + 0.08 * glow.value }],
  }));

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * 5 }],
  }));

  return (
    <View style={[styles.swayWrap, { transform: [{ translateX: sway }] }]}>
      <Pressable
        onPress={() => canOpen && onOpen()}
        disabled={!canOpen}
        onPressIn={() => {
          press.value = withSpring(1);
        }}
        onPressOut={() => {
          press.value = withSpring(0);
        }}
      >
        <Animated.View style={[styles.nodeColumn, popStyle]}>
          <View style={styles.glowHost} pointerEvents="none">
            {canOpen && (
              <Animated.View
                pointerEvents="none"
                style={[styles.glowRing, { borderColor: theme.yellow }, glowStyle]}
              />
            )}
          </View>
          <Animated.View style={[styles.capStack, pressStyle]}>
            <View style={styles.capBack} />
            <View
              style={[
                styles.cap,
                {
                  backgroundColor: opened ? theme.cardAlt : theme.card,
                  opacity: canOpen || opened ? 1 : 0.6,
                },
              ]}
            >
              <LottieView
                source={require('@/assets/animations/gift.json')}
                autoPlay
                loop
                style={styles.lottie}
              />
              {opened && (
                <View style={styles.openedBadge}>
                  <Zap size={14} color={theme.orange} fill={theme.orange} />
                </View>
              )}
            </View>
          </Animated.View>
          <View
            style={[
              styles.pill,
              { backgroundColor: theme.card, borderColor: theme.border },
              canOpen && { backgroundColor: theme.yellow, borderColor: '#E5A400' },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: theme.text },
                canOpen && { color: '#7A5C00' },
                opened && { color: theme.textMuted },
              ]}
              numberOfLines={2}
            >
              {opened ? `+${XP_PER_CHEST} XP · +${XP_PER_CHEST} moedas` : canOpen ? `Abrir baú · +${XP_PER_CHEST} XP e moedas` : 'Baú bloqueado'}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const NODE = 84;

const styles = StyleSheet.create({
  nodeColumn: {
    alignItems: 'center',
    width: 170,
  },
  swayWrap: {
    width: NODE + 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowHost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: NODE + 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    width: NODE + 18,
    height: NODE + 18,
    borderRadius: (NODE + 18) / 2,
    borderWidth: 3,
  },
  capStack: {
    width: NODE + 5,
    height: NODE + 6,
  },
  capBack: {
    position: 'absolute',
    left: 0,
    top: 6,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    backgroundColor: '#E5A400',
  },
  cap: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
    overflow: 'hidden',
  },
  lottie: {
    width: NODE - 16,
    height: NODE - 16,
  },
  openedBadge: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FF9600',
  },
  pill: {
    marginTop: 10,
    minHeight: 34,
    maxWidth: 150,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
  },
});
