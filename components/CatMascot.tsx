import { useEffect, useMemo, useRef } from 'react';
import Animated, { useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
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
  const shake = useSharedValue(0);
  const pressScale = useSharedValue(1);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    breathe.value = withRepeat(
      withSpring(1.04, { damping: 12, stiffness: 60 }),
      -1,
      true
    );
  }, [breathe]);

  const playMeow = async () => {
    try {
      await soundRef.current?.unloadAsync();
      const { sound } = await Audio.Sound.createAsync(require('@/assets/sounds/miau.mp3'));
      soundRef.current = sound;
      sound.setOnPlaybackStatusUpdate((status) => {
        if (!('didJustFinish' in status) || !status.didJustFinish) return;
        sound.unloadAsync().catch(() => {});
        if (soundRef.current === sound) soundRef.current = null;
      });
      await sound.playAsync();
    } catch {
      // falha silenciosa: só a tremida acontece
    }
  };

  const handlePress = () => {
    shake.value = withSequence(
      withTiming(-6, { duration: 60 }),
      withTiming(6, { duration: 60 }),
      withTiming(-4, { duration: 60 }),
      withTiming(4, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
    pressScale.value = withSpring(1.06, { damping: 10 }, () => {
      pressScale.value = withSpring(1);
    });
    playMeow();
  };

  const message = useMemo(() => {
    const list = MESSAGES[mood];
    return list[Math.floor(Date.now() / 60000) % list.length];
  }, [mood]);

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <View pointerEvents="none" style={styles.bubbleWrap}>
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.bubbleText, { color: theme.text }]}>{message}</Text>
        </View>
        <View style={styles.tailWrap}>
          <View
            style={[
              styles.tail,
              { backgroundColor: theme.card, borderBottomColor: theme.border, borderRightColor: theme.border },
            ]}
          />
        </View>
      </View>
      <Pressable onPress={handlePress} style={styles.catPressable}>
        <Animated.View
          style={[
            {
              transform: [
                { scale: breathe.value },
                { translateX: shake.value },
                { scale: pressScale.value },
              ],
            },
            styles.catWrap,
          ]}
        >
          <LottieView
            source={require('@/assets/animations/pookie.json')}
            autoPlay
            loop
            style={styles.catLottie}
          />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 2,
  },
  bubbleWrap: {
    alignItems: 'center',
  },
  bubble: {
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 10,
    maxWidth: 230,
    shadowColor: '#000000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  bubbleText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  tailWrap: {
    marginTop: -9,
    marginLeft: 56,
    alignSelf: 'flex-start',
  },
  tail: {
    width: 14,
    height: 14,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderBottomRightRadius: 3,
    transform: [{ rotate: '45deg' }],
  },
  catPressable: {
    width: 150,
    height: 150,
    marginTop: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catWrap: {
    width: 150,
    height: 150,
    marginTop: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLottie: {
    width: 150,
    height: 150,
  },
});
