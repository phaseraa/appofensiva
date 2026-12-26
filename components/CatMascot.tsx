import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  type GestureResponderEvent,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

// Falas extra por humor da Clove: quanto mais brava, mais cobrança.
const CLOVE_MESSAGES: Record<string, string[]> = {
  neutral: ['Tô de olho...', 'Dia ainda em aberto, hein?', 'Bora fechar o dia!'],
  angry: ['Tô brava, viu?', 'Ontem você me deixou na mão...', 'Sem desculpas hoje!'],
  furious: ['GRRR! FURIOSA!', 'Minha ofensiva... TUDO POR CAUSA DE VOCÊ!', 'Só voltando com OFENSIVA!'],
};

const LONG_PRESS_MS = 350;
const POSITION_KEY = '@catmascot_position_v1';

// Altura ocupada pelo gato (o balão fica ao lado, não empilha).
const WRAP_HEIGHT = 150;
// O overlay do mascote fica a 110px do topo da área útil (logo abaixo do
// cabeçalho); o limite de arraste evita encostar no cabeçalho.
const OVERLAY_TOP = 110;
const MIN_DRAG_Y = -60;

interface CatMascotProps {
  mood: CatMood;
  theme: ThemeColors;
  /** Altura da área útil (trilha) onde o mascote se move, medida no layout. */
  containerHeight: number;
  /** Humor atual da Clove, para cobrar mais quando brava/furiosa. */
  cloveMood?: 'animated' | 'neutral' | 'angry' | 'furious';
}

export function CatMascot({ mood, theme, containerHeight, cloveMood }: CatMascotProps) {
  const breathe = useSharedValue(1);
  const shakeX = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const heldScale = useSharedValue(1);
  const player = useAudioPlayer(meowSound);
  const playerRef = useRef(player);
  playerRef.current = player;
  const [held, setHeld] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragGestureRef = useRef(false);
  const dragStartRef = useRef({ pageX: 0, pageY: 0, x: 0, y: 0 });
  const { width: windowWidth } = useWindowDimensions();

  useEffect(() => {
    breathe.value = withRepeat(
      withSpring(1.04, { damping: 12, stiffness: 60 }),
      -1,
      true
    );
  }, [breathe]);

  const [message, setMessage] = useState(() => MESSAGES.idle[0]);
  const rotateMessage = useCallback(() => {
    setMessage((current) => {
      const rawExtra = cloveMood ? CLOVE_MESSAGES[cloveMood] : undefined;
      const extra = Array.isArray(rawExtra) ? rawExtra : [];
      const base = MESSAGES[mood];
      const list = [...extra, ...base];
      const options = list.filter((m) => m !== current);
      const pick = options[Math.floor(Math.random() * options.length)] ?? list[0];
      return pick;
    });
  }, [mood, cloveMood]);

  // Ao mudar humor/mood, volta a uma frase condizente.
  useEffect(() => {
    const rawExtra = cloveMood ? CLOVE_MESSAGES[cloveMood] : undefined;
    const extra = Array.isArray(rawExtra) ? rawExtra : [];
    const list = [...extra, ...MESSAGES[mood]];
    setMessage((current) => (list.includes(current) ? current : list[0]));
  }, [mood, cloveMood]);

  const clampBounds = useCallback((): { maxX: number; minY: number; maxY: number } => {
    // Gato centralizado: o balão fica à direita dele, então reserva espaço
    // (gato ~85px do centro + balão ~180px) para não sair da tela.
    const maxX = Math.max(0, windowWidth / 2 - 85 - 180);
    const minY = MIN_DRAG_Y;
    const maxY = Math.max(minY, containerHeight - OVERLAY_TOP - WRAP_HEIGHT);
    return { maxX, minY, maxY };
  }, [windowWidth, containerHeight]);

  const clampDrag = useCallback(
    (x: number, y: number): { x: number; y: number } => {
      const { maxX, minY, maxY } = clampBounds();
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(minY, Math.min(maxY, y)),
      };
    },
    [clampBounds]
  );

  // Restaura a posição salva e re-aplica os limites se a tela mudar.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(POSITION_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown };
        if (typeof parsed?.x !== 'number' || typeof parsed?.y !== 'number') return;
        const safe = clampDrag(parsed.x, parsed.y);
        dragX.value = safe.x;
        dragY.value = safe.y;
      })
      .catch(() => {
        // posição salva inválida: mantém o padrão centralizado
      });
    return () => {
      cancelled = true;
    };
    // Re-clampa também quando os limites mudam (rotação/resize).
  }, [clampDrag, dragX, dragY]);

  const persistPosition = useCallback(
    (x: number, y: number) => {
      AsyncStorage.setItem(POSITION_KEY, JSON.stringify({ x, y })).catch(() => {
        // falha ao salvar: o mascote apenas volta ao centro no próximo app
      });
    },
    []
  );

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

  const handleLongPress = (e: GestureResponderEvent) => {
    dragGestureRef.current = true;
    dragStartRef.current = {
      pageX: e.nativeEvent.pageX,
      pageY: e.nativeEvent.pageY,
      x: dragX.value,
      y: dragY.value,
    };
    rotateMessage();
    setHeld(true);
    heldScale.value = withSpring(1.08, { damping: 14, stiffness: 200 });
  };

  const handleMove = (e: GestureResponderEvent) => {
    if (!dragGestureRef.current) return;
    const start = dragStartRef.current;
    const next = clampDrag(
      start.x + (e.nativeEvent.pageX - start.pageX),
      start.y + (e.nativeEvent.pageY - start.pageY)
    );
    dragX.value = next.x;
    dragY.value = next.y;
  };

  const handleRelease = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!held) return;
    setHeld(false);
    heldScale.value = withSpring(1, { damping: 14, stiffness: 200 });
    if (dragGestureRef.current) {
      persistPosition(dragX.value, dragY.value);
    }
  };

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.catWrap,
          {
            transform: [
              { translateX: dragX },
              { translateY: dragY },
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
      <Animated.View
        pointerEvents="none"
        style={[
          styles.bubbleWrap,
          { transform: [{ translateX: dragX }, { translateY: dragY }] },
        ]}
      >
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.bubbleText, { color: theme.text }]}>{message}</Text>
        </View>
        <View style={styles.tailWrap}>
          <View
            style={[
              styles.tail,
              { backgroundColor: theme.card, borderTopColor: theme.border, borderLeftColor: theme.border },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  bubbleWrap: {
    position: 'absolute',
    left: 152,
    height: 150,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bubble: {
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: 165,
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
    marginLeft: -9,
  },
  tail: {
    width: 14,
    height: 14,
    borderLeftWidth: 2,
    borderTopWidth: 2,
    borderTopLeftRadius: 3,
    transform: [{ rotate: '45deg' }],
  },
  catWrap: {
    width: 150,
    height: 150,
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
