import { useEffect, useRef, useState } from 'react';
import {
  Animated as RNAnimated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withDelay,
  withTiming,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { XP_PER_CHEST } from '@/lib/types';

interface ChestNodeProps {
  sway: number;
  opened: boolean;
  canOpen: boolean;
  theme: ThemeColors;
  tooltipVisible: boolean;
  onPress: (() => void) | undefined;
}

export function ChestNode({ sway, opened, canOpen, theme, tooltipVisible, onPress }: ChestNodeProps) {
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);

  // Balão temporário (Liquid Glass) com a recompensa do baú.
  const tooltipOpacity = useRef(new RNAnimated.Value(0)).current;
  const tooltipScale = useRef(new RNAnimated.Value(0.9)).current;
  const tooltipY = useRef(new RNAnimated.Value(4)).current;

  useEffect(() => {
    if (tooltipVisible) {
      RNAnimated.parallel([
        RNAnimated.timing(tooltipOpacity, { toValue: 1, duration: 140, useNativeDriver: true }),
        RNAnimated.parallel([
          RNAnimated.spring(tooltipScale, { toValue: 1, friction: 5, useNativeDriver: true }),
          RNAnimated.spring(tooltipY, { toValue: 0, friction: 5, useNativeDriver: true }),
        ]),
      ]).start();
    } else {
      RNAnimated.timing(tooltipOpacity, { toValue: 0, duration: 120, useNativeDriver: true }).start();
    }
  }, [tooltipVisible, tooltipOpacity, tooltipScale, tooltipY]);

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

  // Press via RN Animated (useNativeDriver): afunda no toque, rebote na solta.
  const pressScale = useRef(new RNAnimated.Value(1)).current;
  const pressY = useRef(new RNAnimated.Value(0)).current;
  // Check entra com bounce (0 → 1.2 → 1).
  const checkScale = useRef(new RNAnimated.Value(opened ? 1 : 0)).current;

  useEffect(() => {
    if (opened) {
      checkScale.setValue(0);
      RNAnimated.sequence([
        RNAnimated.timing(checkScale, {
          toValue: 1.2,
          duration: 160,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        RNAnimated.spring(checkScale, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  }, [opened, checkScale]);

  const handlePressIn = () => {
    setPressed(true);
    RNAnimated.parallel([
      RNAnimated.spring(pressScale, {
        toValue: 0.94,
        speed: 40,
        bounciness: 6,
        useNativeDriver: true,
      }),
      RNAnimated.spring(pressY, { toValue: 3, speed: 40, bounciness: 6, useNativeDriver: true }),
    ]).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    RNAnimated.parallel([
      RNAnimated.spring(pressScale, { toValue: 1, friction: 4, useNativeDriver: true }),
      RNAnimated.spring(pressY, { toValue: 0, friction: 4, useNativeDriver: true }),
    ]).start();
  };

  // Mesmos PNGs das tarefas: bloqueado / liberado (atual) / resgatado
  // (concluida, SEM check embutido). O check é badge em código no canto.
  const variant = opened ? 'concluida' : canOpen ? 'atual' : 'bloqueada';
  const sources = TRAIL_BUTTON_SOURCES[variant];

  const checkStyle = { transform: [{ scale: checkScale }] };

  return (
    <View style={[styles.swayWrap, { transform: [{ translateX: sway }] }]}>
      <Pressable
        onPress={canOpen && onPress ? onPress : undefined}
        disabled={!canOpen}
        onPressIn={opened ? undefined : handlePressIn}
        onPressOut={opened ? undefined : handlePressOut}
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
          <RNAnimated.View
            style={[styles.button, { transform: [{ scale: pressScale }, { translateY: pressY }] }]}
          >
            <Image
              source={pressed ? sources.pressed : sources.normal}
              style={styles.buttonImage}
              resizeMode="contain"
            />
            <View pointerEvents="none" style={styles.buttonOverlay}>
              <LottieView
                source={require('@/assets/animations/gift.json')}
                autoPlay
                loop
                style={styles.lottie}
              />
            </View>
            {opened && (
              <RNAnimated.View pointerEvents="none" style={checkStyle}>
                <View style={styles.checkBadge}>
                  <Check size={16} color="#FFFFFF" strokeWidth={3.5} />
                </View>
              </RNAnimated.View>
            )}
          </RNAnimated.View>
          <RNAnimated.View
            pointerEvents="none"
            style={[
              styles.tooltip,
              {
                opacity: tooltipOpacity,
                transform: [{ scale: tooltipScale }, { translateY: tooltipY }],
              },
            ]}
          >
            <View style={styles.tooltipCard}>
              <Text style={styles.tooltipText} numberOfLines={2}>
                {canOpen
                  ? `+${XP_PER_CHEST} XP · +${XP_PER_CHEST} moedas`
                  : opened
                    ? `Resgatado · +${XP_PER_CHEST} XP e moedas`
                    : 'Baú bloqueado'}
              </Text>
            </View>
          </RNAnimated.View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

type TrailVariant = 'atual' | 'bloqueada' | 'concluida' | 'concluida_check';

// Fontes compartilhadas com a trilha (mesmos PNGs, normal/apertado).
const TRAIL_BUTTON_SOURCES: Record<TrailVariant, { normal: number; pressed: number }> = {
  atual: {
    normal: require('@/assets/botoes/atual_normal.png'),
    pressed: require('@/assets/botoes/atual_apertado.png'),
  },
  bloqueada: {
    normal: require('@/assets/botoes/bloqueada_normal.png'),
    pressed: require('@/assets/botoes/bloqueada_apertado.png'),
  },
  concluida: {
    normal: require('@/assets/botoes/concluida_normal.png'),
    pressed: require('@/assets/botoes/concluida_apertado.png'),
  },
  concluida_check: {
    normal: require('@/assets/botoes/concluida_check_normal.png'),
    pressed: require('@/assets/botoes/concluida_check_apertado.png'),
  },
};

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
  button: {
    width: NODE,
    height: NODE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonImage: {
    width: NODE,
    height: NODE,
  },
  buttonOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: NODE - 16,
    height: NODE - 16,
  },
  checkBadge: {
    position: 'absolute',
    right: -2,
    bottom: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#58CC02',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tooltip: {
    position: 'absolute',
    top: -46,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tooltipCard: {
    maxWidth: 150,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.2,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  tooltipText: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    color: '#1F2937',
  },
});
