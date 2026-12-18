import { useEffect, useMemo } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { View, Text, StyleSheet } from 'react-native';
import type { ThemeColors } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type CatMood = 'idle' | 'worried' | 'celebrating';

const MESSAGES: Record<CatMood, string[]> = {
  idle: ['Vamos lá!', 'Você consegue!', 'Falta pouco!', 'Bora nessa!'],
  worried: ['Sua ofensiva...', 'Não desiste!', 'A chama está fraca...'],
  celebrating: ['MIÁU! Perfeito!', 'Dia fechado!', 'Você é demais!', 'Ofensiva garantida!'],
};

interface CatMascotProps {
  mood: CatMood;
  theme: ThemeColors;
}

export function CatMascot({ mood, theme }: CatMascotProps) {
  const breathe = useSharedValue(1);
  const mouthOpen = useSharedValue(0);

  useEffect(() => {
    breathe.value = withRepeat(
      withSpring(1.04, { damping: 12, stiffness: 60 }),
      -1,
      true
    );
  }, [breathe]);

  useEffect(() => {
    if (mood === 'celebrating') {
      mouthOpen.value = withTiming(1, { duration: 150 });
    } else {
      mouthOpen.value = withTiming(0, { duration: 150 });
    }
  }, [mood, mouthOpen]);

  const mouthProps = useAnimatedProps(() => ({ r: 3 + mouthOpen.value * 4 }));

  const message = useMemo(() => {
    const list = MESSAGES[mood];
    return list[Math.floor(Date.now() / 60000) % list.length];
  }, [mood]);

  return (
    <View style={styles.wrap}>
      <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.bubbleText, { color: theme.text }]}>{message}</Text>
      </View>
      <Animated.View style={{ transform: [{ scale: breathe.value }] }}>
        <Svg width={92} height={92} viewBox="0 0 100 100">
          {/* orelhas */}
          <Path d="M20 32 L14 12 L36 22 Z" fill={theme.cat} />
          <Path d="M80 32 L86 12 L64 22 Z" fill={theme.cat} />
          <Path d="M22 28 L19 17 L30 24 Z" fill="#FF8FA8" />
          <Path d="M78 28 L81 17 L70 24 Z" fill="#FF8FA8" />
          {/* cabeça */}
          <Circle cx="50" cy="52" r="34" fill={theme.cat} />
          {/* listras */}
          <Path d="M36 24 Q40 30 36 34" stroke="#E8934A" strokeWidth="2.5" fill="none" />
          <Path d="M50 20 Q50 27 50 33" stroke="#E8934A" strokeWidth="2.5" fill="none" />
          <Path d="M64 24 Q60 30 64 34" stroke="#E8934A" strokeWidth="2.5" fill="none" />
          {/* olhos */}
          {mood === 'celebrating' ? (
            <>
              <Path d="M30 46 Q35 40 40 46" stroke="#3C3C3C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <Path d="M60 46 Q65 40 70 46" stroke="#3C3C3C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </>
          ) : mood === 'worried' ? (
            <>
              <Ellipse cx="35" cy="46" rx="4" ry="5.5" fill="#3C3C3C" />
              <Ellipse cx="65" cy="46" rx="4" ry="5.5" fill="#3C3C3C" />
              <Path d="M29 39 L39 41" stroke="#3C3C3C" strokeWidth="2.5" strokeLinecap="round" />
              <Path d="M71 39 L61 41" stroke="#3C3C3C" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <Ellipse cx="35" cy="46" rx="4" ry="5.5" fill="#3C3C3C" />
              <Ellipse cx="65" cy="46" rx="4" ry="5.5" fill="#3C3C3C" />
            </>
          )}
          {/* nariz e boca */}
          <Path d="M47 56 L53 56 L50 60 Z" fill="#E36A8A" />
          <AnimatedCircle cx="50" cy={64 + mouthOpen.value * 2} animatedProps={mouthProps} fill="#3C3C3C" />
          {/* bigodes */}
          <Path d="M18 52 L30 54" stroke="#3C3C3C" strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M18 60 L30 58" stroke="#3C3C3C" strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M82 52 L70 54" stroke="#3C3C3C" strokeWidth="1.8" strokeLinecap="round" />
          <Path d="M82 60 L70 58" stroke="#3C3C3C" strokeWidth="1.8" strokeLinecap="round" />
          {/* bochechas */}
          <Ellipse cx="27" cy="58" rx="4.5" ry="3" fill="#FF8FA8" opacity="0.6" />
          <Ellipse cx="73" cy="58" rx="4.5" ry="3" fill="#FF8FA8" opacity="0.6" />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 6,
  },
  bubble: {
    borderRadius: 16,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: 190,
  },
  bubbleText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    lineHeight: 18,
  },
});
