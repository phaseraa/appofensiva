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
import Animated, { FadeIn, useSharedValue, withSpring, withSequence, withTiming } from 'react-native-reanimated';
import LottieView from 'lottie-react-native';
import { useAudioPlayer } from 'expo-audio';
import type { ThemeColors } from '@/lib/theme';
import meowSound from '@/assets/sounds/meow.mp3';
import { useTutorialTarget } from '@/hooks/useTutorialTargets';

export type CatMood = 'idle' | 'worried' | 'celebrating';

/** Humores da animação da Clove (assets/animations/clove_anim). */
type AnimMood = 'parada' | 'feliz' | 'brava' | 'soneca' | 'miando';

// Requires estáticos no topo: pré-carrega todos os humores no bundle.
const MOOD_SOURCES: Record<AnimMood, number> = {
  parada: require('@/assets/animations/clove_anim/clove_parada.json'),
  feliz: require('@/assets/animations/clove_anim/clove_feliz.json'),
  brava: require('@/assets/animations/clove_anim/clove_brava.json'),
  soneca: require('@/assets/animations/clove_anim/clove_soneca.json'),
  miando: require('@/assets/animations/clove_anim/clove_miando.json'),
};

const MEOW_MAX_MS = 3500;
const HAPPY_PULSE_MS = 5000;
const IDLE_SLEEP_MS = 5 * 60 * 1000;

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

// Falas de eventos do caminho da semana: usadas uma vez ao selar o caminho
// ('feliz') e ao gastar o Passe de Ajuste ('brava'); fallback para as falas
// normais quando não há entrada para o humor.
const WEEK_EVENT_MESSAGES: { event: 'locked' | 'adjust'; lines: string[] }[] = [
  { event: 'locked', lines: ['Caminho selado! Bora nessa!', 'Semana trancada, foco total!', 'Agora é ofensiva!'] },
  { event: 'adjust', lines: ['GRRR! Gastei suas moedas!', 'Só 1 Passe, hein?!', 'Não me provoca de novo!'] },
];

export function weekEventLines(event: 'locked' | 'adjust'): string[] {
  return WEEK_EVENT_MESSAGES.find((e) => e.event === event)?.lines ?? [];
}

const POSITION_KEY = '@catmascot_position_v1';

// Tamanho contido da Clove: mesmo box para todos os humores, sem vazar
// para cima (barra amarela) nem cobrir a trilha.
const CAT_SIZE = 80;
// Proporção original das animações: 400x320 (5:4).
const CAT_LOTTIE_HEIGHT = 64;
// Altura ocupada pelo gato (o balão fica ao lado, não empilha).
const WRAP_HEIGHT = CAT_SIZE;
// O overlay do mascote fica a 60px do topo da área útil (logo abaixo da linha
// de humor); o limite de arraste evita encostar no cabeçalho.
const OVERLAY_TOP = 60;
const MIN_DRAG_Y = -20;

interface CatMascotProps {
  mood: CatMood;
  theme: ThemeColors;
  /** Altura da área útil (trilha) onde o mascote se move, medida no layout. */
  containerHeight: number;
  /** Humor atual da Clove, para cobrar mais quando brava/furiosa. */
  cloveMood?: 'animated' | 'neutral' | 'angry' | 'furious';
  /** Incrementado ao concluir uma meta ou resgatar presente: Clove fica feliz 2 ciclos. */
  celebratePulse?: number;
  /** Pulse de eventos pontuais do caminho da semana: 'feliz' ao selar, 'brava' ao usar o Passe. */
  weekEvent?: 'locked' | 'adjust' | null;
}

export function CatMascot({ mood, theme, containerHeight, cloveMood, celebratePulse, weekEvent }: CatMascotProps) {
  const shakeX = useSharedValue(0);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const heldScale = useSharedValue(1);
  const player = useAudioPlayer(meowSound);
  const playerRef = useRef(player);
  playerRef.current = player;
  const [held, setHeld] = useState(false);
  const dragGestureRef = useRef(false);
  const movedRef = useRef(false);
  const dragStartRef = useRef({ pageX: 0, pageY: 0, x: 0, y: 0 });
  const lastInteractionRef = useRef(Date.now());
  const [happyTemp, setHappyTemp] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const [isMeowing, setIsMeowing] = useState(false);
  const meowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { width: windowWidth } = useWindowDimensions();
  const mascotRef = useTutorialTarget('mascot');

  // Feliz temporário: 2 ciclos aproximados após concluir meta/resgatar presente.
  useEffect(() => {
    if (!celebratePulse) return;
    setHappyTemp(true);
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    happyTimerRef.current = setTimeout(() => setHappyTemp(false), HAPPY_PULSE_MS);
    return () => {
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    };
  }, [celebratePulse]);

  // Eventos do caminho da semana: selar deixa a Clove feliz; gastar o Passe
  // de Ajuste a deixa brava por um ciclo (balão curto no próximo toque).
  useEffect(() => {
    if (!weekEvent) return;
    setHappyTemp(weekEvent === 'locked');
    setSleepy(false);
    if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    happyTimerRef.current = setTimeout(() => setHappyTemp(false), HAPPY_PULSE_MS);
    return () => {
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    };
  }, [weekEvent]);

  // Soneca: entre 22h e 6h, ou após 5 minutos sem interação.
  useEffect(() => {
    const evaluate = () => {
      const hour = new Date().getHours();
      const night = hour >= 22 || hour < 6;
      const idle = Date.now() - lastInteractionRef.current > IDLE_SLEEP_MS;
      setSleepy(night || idle);
    };
    evaluate();
    const interval = setInterval(evaluate, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      if (meowTimerRef.current) clearTimeout(meowTimerRef.current);
      if (happyTimerRef.current) clearTimeout(happyTimerRef.current);
    };
  }, []);

  // Prioridade: miando > feliz recém-concluída > brava > soneca >
  // feliz (dia completo) > parada.
  const animMood: AnimMood = isMeowing
    ? 'miando'
    : happyTemp
      ? 'feliz'
      : mood === 'worried' || cloveMood === 'angry' || cloveMood === 'furious'
        ? 'brava'
        : sleepy
          ? 'soneca'
          : mood === 'celebrating'
            ? 'feliz'
            : 'parada';

  const [message, setMessage] = useState(() => MESSAGES.idle[0]);
  // Balão do evento do caminho da semana: uma frase dedicada enquanto o
  // evento está ativo (pulso), com fallback para as falas normais.
  const [eventMessage, setEventMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!weekEvent) return;
    const lines = weekEventLines(weekEvent);
    const list = lines.length > 0 ? lines : [...MESSAGES[mood], ...(cloveMood ? CLOVE_MESSAGES[cloveMood] ?? [] : [])];
    setEventMessage(list[Math.floor(Math.random() * list.length)] ?? list[0] ?? null);
    const timer = setTimeout(() => setEventMessage(null), HAPPY_PULSE_MS);
    return () => clearTimeout(timer);
  }, [weekEvent, mood, cloveMood]);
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
    // O balão agora fica ao lado do gato: reserva o gato (80px) + balão
    // (~165px) a partir do centro para o balão não sair da tela.
    const maxX = Math.max(0, windowWidth / 2 - CAT_SIZE / 2 - 165);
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

  const startMeow = () => {
    // Ignora novos toques enquanto o miado não termina.
    if (isMeowing) return;
    setIsMeowing(true);
    playMeow();
    if (meowTimerRef.current) clearTimeout(meowTimerRef.current);
    // Rede de segurança: caso onAnimationFinish não dispare (ex.: web).
    meowTimerRef.current = setTimeout(() => setIsMeowing(false), MEOW_MAX_MS);
    shakeX.value = withSequence(
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(-5, { duration: 60 }),
      withTiming(0, { duration: 60 })
    );
  };

  const handleMove = (e: GestureResponderEvent) => {
    if (!dragGestureRef.current) return;
    const start = dragStartRef.current;
    const dx = e.nativeEvent.pageX - start.pageX;
    const dy = e.nativeEvent.pageY - start.pageY;
    // Arrastar não é tocar: só mie se o dedo quase não se mover.
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) movedRef.current = true;
    const next = clampDrag(start.x + dx, start.y + dy);
    dragX.value = next.x;
    dragY.value = next.y;
  };

  const handleRelease = () => {
    if (!dragGestureRef.current) return;
    setHeld(false);
    heldScale.value = withSpring(1, { damping: 14, stiffness: 200 });
    persistPosition(dragX.value, dragY.value);
    dragGestureRef.current = false;
    if (!movedRef.current) startMeow();
  };

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <Animated.View
        pointerEvents="box-none"
        ref={mascotRef}
        style={[
          styles.catWrap,
          {
            transform: [
              { translateX: dragX },
              { translateY: dragY },
              { scale: 1 },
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
            onPressOut={handleRelease}
            onPressMove={handleMove}
            onStartShouldSetResponder={() => true}
            onResponderGrant={(e) => {
              dragGestureRef.current = true;
              movedRef.current = false;
              lastInteractionRef.current = Date.now();
              dragStartRef.current = {
                pageX: e.nativeEvent.pageX,
                pageY: e.nativeEvent.pageY,
                x: dragX.value,
                y: dragY.value,
              };
              rotateMessage();
              setHeld(true);
              heldScale.value = withSpring(1.08, { damping: 14, stiffness: 200 });
            }}
            style={styles.catPressable}
          >
            {/* key={animMood} + FadeIn: troca de humor com fade rápido, sem travar no quadro antigo. */}
            <Animated.View key={animMood} entering={FadeIn.duration(140)} style={styles.catLottieWrap}>
              <LottieView
                source={MOOD_SOURCES[animMood]}
                autoPlay
                loop={animMood !== 'miando'}
                onAnimationFinish={animMood === 'miando' ? () => setIsMeowing(false) : undefined}
                resizeMode="contain"
                style={styles.catLottie}
              />
            </Animated.View>
          </Pressable>
        </Animated.View>
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.bubbleWrap, { transform: [{ translateX: dragX }, { translateY: dragY }] }]}
      >
        <View style={styles.tailWrap}>
          <View
            style={[
              styles.tail,
              { backgroundColor: theme.card, borderTopColor: theme.border, borderLeftColor: theme.border },
            ]}
          />
        </View>
        <View style={[styles.bubble, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.bubbleText, { color: theme.text }]}>{eventMessage ?? message}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  bubbleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bubble: {
    borderRadius: 20,
    borderWidth: 2,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: 160,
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
    marginRight: -9,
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
    width: CAT_SIZE,
    height: CAT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPressableWrap: {
    width: CAT_SIZE,
    height: CAT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: CAT_SIZE / 2,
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
    width: CAT_SIZE,
    height: CAT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  catLottieWrap: {
    width: CAT_SIZE,
    height: CAT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // Mesmo box para todos os humores, na proporção 400x320 sem distorcer.
  catLottie: {
    width: CAT_SIZE,
    height: CAT_LOTTIE_HEIGHT,
  },
});
