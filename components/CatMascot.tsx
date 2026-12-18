import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, type GestureResponderEvent } from 'react-native';
import Animated, { useSharedValue, withRepeat, withSpring, withSequence, withTiming } from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import { useAudioPlayer } from 'expo-audio';
import type { ThemeColors } from '@/lib/theme';
import meowSound from '@/assets/sounds/meow.mp3';

export type CatMood = 'idle' | 'worried' | 'celebrating';

const MESSAGES: Record<CatMood, string[]> = {
  idle: ['Vamos lá!', 'Você consegue!', 'Falta pouco!', 'Bora nessa!'],
  worried: ['Sua ofensiva...', 'Não desiste!', 'A chama está fraca...'],
  celebrating: ['MIÁU! Perfeito!', 'Dia fechado!', 'Você é demais!', 'Ofensiva garantida!'],
};

const LONG_PRESS_MS = 350;

interface CatMascotProps {
  mood: CatMood;
  theme: ThemeColors;
}

export function CatMascot({ mood, theme }: CatMascotProps) {
  const breathe = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const dragX = useSharedValue(0);
  const heldScale = useSharedValue(1);
  const player = useAudioPlayer(meowSound);
  const playerRef = useRef(player);
  playerRef.current = player;
  const [held, setHeld] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragGestureRef = useRef(false);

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

  const playMeow = () => {
    try {
      playerRef.current.seekTo(0);
      playerRef.current.play();
    } catch {
      // som indisponível: segue sem áudio
    }
  };

  const handlePress = () => {
    if (dragGestureRef.current) {
      dragGestureRef.current = false;
      return;
    }
    playMeow();
    shakeX.value = withSequence(
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(-5, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
  };

  const handleLongPress = () => {
    dragGestureRef.current = true;
    setHeld(true);
    heldScale.value = withSpring(1.08, { damping: 14, stiffness: 200 });
  };

  const handleMove = (e: GestureResponderEvent) => {
    if (!held) return;
    const maxShift = 130;
    const next = Math.max(-maxShift, Math.min(maxShift, e.nativeEvent.locationX - 75));
    dragX.value = withSpring(next, { damping: 20, stiffness: 220 });
  };

  const handleRelease = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!held) return;
    setHeld(false);
    heldScale.value = withSpring(1, { damping: 14, stiffness: 200 });
  };

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.bubbleWrap, { transform: [{ translateX: dragX }] }]}
      >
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
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.catWrap,
          {
            transform: [
              { translateX: dragX },
              { scale: breathe.value },
            ],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.catPressableWrap,
            {
              transform: [
                { translateX: shakeX },
                { scale: heldScale },
              ],
            },
            held && styles.catHeld,
          ]}
        >
          <Pressable
            onPress={handlePress}
            onLongPress={handleLongPress}
            onPressOut={handleRelease}
            onPressMove={handleMove}
            delayLongPress={LONG_PRESS_MS}
            style={styles.catPressable}
          >
            <LottieView
              source={require('@/assets/animations/pookie.json')}
              autoPlay
              loop
              style={styles.catLottie}
            />
          </Pressable>
        </Animated.View>
      </Animated.View>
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
    marginTop: -28,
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
  catWrap: {
    width: 150,
    height: 150,
    marginTop: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPressableWrap: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 75,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  catHeld: {
    borderColor: '#FF9600',
    backgroundColor: 'rgba(255, 150, 0, 0.12)',
    shadowColor: '#FF9600',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  catPressable: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLottie: {
    width: 150,
    height: 150,
  },
});
