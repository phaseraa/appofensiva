import { useEffect, useMemo } from 'react';
import Animated, { useSharedValue, withRepeat, withSpring } from 'react-native-reanimated';
import { View, Text, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import type { ThemeColors } from '@/lib/theme';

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

  useEffect(() => {
    breathe.value = withRepeat(
      withSpring(1.04, { damping: 12, stiffness: 60 }),
      -1,
      true
    );
  }, [breathe]);

  const message = useMemo(() => {
    const list = MESSAGES[mood];
    return list[Math.floor(Date.now() / 60000) % list.length];
  }, [mood]);

  return (
    <View style={styles.wrap}>
      <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.bubbleText, { color: theme.text }]}>{message}</Text>
      </View>
      <Animated.View style={[{ transform: [{ scale: breathe.value }] }, styles.catWrap]}>
        <LottieView
          source={require('@/assets/animations/pookie.json')}
          autoPlay
          loop
          style={styles.catLottie}
        />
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
  catWrap: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLottie: {
    width: 110,
    height: 110,
  },
});
