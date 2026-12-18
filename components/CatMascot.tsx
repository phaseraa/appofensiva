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
      <View style={styles.bubbleRow}>
        <View
          style={[
            styles.bubble,
            { backgroundColor: theme.card, borderColor: theme.text, shadowColor: theme.text },
          ]}
        >
          <Text style={[styles.bubbleText, { color: theme.text }]}>{message}</Text>
        </View>
        <View style={[styles.tailWrap, { backgroundColor: theme.card, borderColor: theme.text }]} />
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
    gap: 2,
  },
  bubbleRow: {
    alignItems: 'flex-end',
  },
  bubble: {
    borderRadius: 22,
    borderWidth: 2.5,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxWidth: 200,
    marginBottom: 8,
    shadowOpacity: 0.35,
    shadowRadius: 0,
    shadowOffset: { width: 2, height: 3 },
    elevation: 4,
  },
  tailWrap: {
    position: 'absolute',
    bottom: -3,
    right: 26,
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 2.5,
    borderTopLeftRadius: 0,
    borderBottomRightRadius: 22,
    transform: [{ rotate: '15deg' }],
  },
  bubbleText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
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
