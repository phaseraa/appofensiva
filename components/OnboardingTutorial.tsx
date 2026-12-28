import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTutorialRegistry } from '@/hooks/useTutorialTargets';

const TUTORIAL_KEY = '@rasteador-habitos:tutorial-v1';

export async function readTutorialSeen(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(TUTORIAL_KEY)) === 'true';
  } catch {
    return false;
  }
}

async function writeTutorialSeen() {
  try {
    await AsyncStorage.setItem(TUTORIAL_KEY, 'true');
  } catch {
    // falha silenciosa: tutorial pode reaparecer na próxima sessão
  }
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TutorialStep {
  title: string;
  text: string;
  /** Alvos medidos: o spotlight usa o primeiro encontrado com sucesso. */
  targetIds: string[];
  /** Margem extra ao redor do retângulo alvo. */
  pad?: number;
  fallback: Rect;
}

const PAD = 8;

const STEPS: TutorialStep[] = [
  {
    title: 'Ofensiva e XP',
    text: 'Acompanhe sua ofensiva diária de fogo e os raios (XP) que você ganha ao concluir metas.',
    targetIds: ['header-stats'],
    fallback: { x: 24, y: 70, width: 220, height: 36 },
  },
  {
    title: 'Conheça a Clove',
    text: 'Esta é a Clove! Você pode arrastar ela pela tela e tocar nela para ouvir um miado.',
    targetIds: ['mascot'],
    pad: 4,
    fallback: { x: 110, y: 200, width: 150, height: 150 },
  },
  {
    title: 'Conclua suas metas',
    text: 'Toque em uma meta para concluir. Se quiser lembrar o nome dela, o balão aparece ao tocar.',
    targetIds: ['path-first-node'],
    pad: 4,
    fallback: { x: 130, y: 330, width: 84, height: 84 },
  },
  {
    title: 'A aba da Clove',
    text: 'Aqui você acompanha o estado da Clove e suas interações.',
    targetIds: ['tab-calendario'],
    fallback: { x: 40, y: -60, width: 90, height: 56 },
  },
  {
    title: 'Loja da Clove',
    text: 'Use suas Clove Coins aqui para comprar itens como o Escudo da Clove e Poção de XP em Dobro.',
    targetIds: ['tab-loja'],
    fallback: { x: 250, y: -60, width: 90, height: 56 },
  },
];

const ARROW = 14;
const CARD_MAX_WIDTH = 320;

export function OnboardingTutorial({ visible, onFinish }: { visible: boolean; onFinish: () => void }) {
  const { get } = useTutorialRegistry();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<Rect | null>(null);

  const backdrop = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;

  const measure = useCallback(
    (stepIndex: number) => {
      const def = STEPS[stepIndex];
      const tryIds = async () => {
        for (const id of def.targetIds) {
          const node = get(id);
          if (!node) continue;
          const rect = await new Promise<Rect | null>((resolve) => {
            node.measureInWindow((x, y, width, height) =>
              resolve(width > 0 && height > 0 ? { x, y, width, height } : null)
            );
          });
          if (rect) {
            setTarget(rect);
            return;
          }
        }
        setTarget(null);
      };
      void tryIds();
    },
    [get]
  );

  // measureInWindow é async no nativo: mede após montar o passo e no resize.
  useEffect(() => {
    if (!visible) return;
    setTarget(null);
    const id = requestAnimationFrame(() => measure(step));
    return () => cancelAnimationFrame(id);
  }, [visible, step, windowWidth, windowHeight, measure]);

  useEffect(() => {
    if (visible) {
      Animated.timing(backdrop, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible, backdrop]);

  const popIn = useCallback(() => {
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [pop]);

  useEffect(() => {
    if (visible && target) popIn();
  }, [visible, target, popIn]);

  const close = () => {
    Animated.timing(backdrop, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      void writeTutorialSeen();
      onFinish();
    });
  };

  const def = STEPS[step];
  const isLast = step === STEPS.length - 1;

  // Retângulo do spotlight (com padding) e clamp à tela.
  const spot = useMemo(() => {
    const r = target ?? def.fallback;
    const pad = def.pad ?? PAD;
    const w = Math.min(r.width + pad * 2, windowWidth - 16);
    const x = Math.max(8, Math.min(r.x + r.width / 2 - w / 2, windowWidth - 8 - w));
    return { x, y: r.y - pad, width: w, height: r.height + pad * 2 };
  }, [target, def, windowWidth]);

  // Card acima ou abaixo do alvo, o que tiver mais espaço.
  const card = useMemo<{ top: number; left: number; width: number }>(() => {
    const belowSpace = windowHeight - (spot.y + spot.height);
    const above = belowSpace < 170;
    const left = Math.max(16, Math.min(spot.x + spot.width / 2 - CARD_MAX_WIDTH / 2, windowWidth - 16 - CARD_MAX_WIDTH));
    const top = above
      ? Math.max(16, spot.y - 16 - 148)
      : Math.min(windowHeight - 16 - 148, spot.y + spot.height + 16);
    return { top, left, width: Math.min(CARD_MAX_WIDTH, windowWidth - 32) };
  }, [spot, windowHeight, windowWidth]);

  const cardRight = card.left + card.width;
  const targetCenterX = spot.x + spot.width / 2;
  // Seta fica dentro do card, apontando para o centro do alvo.
  const arrowLeft = Math.max(card.left + 12, Math.min(targetCenterX - ARROW / 2, cardRight - 12 - ARROW));
  const arrowAbove = card.top < spot.y;
  const arrowStyle: ViewStyle = arrowAbove
    ? { top: -ARROW / 2, left: arrowLeft - card.left }
    : { bottom: -ARROW / 2, left: arrowLeft - card.left };

  const highlight = target || def.fallback.y > 0;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: backdrop }]}>
        {/* Spotlight: 4 máscaras escuras deixam o alvo nítido no centro. */}
        {highlight && (
          <>
            <View style={[styles.mask, { left: 0, right: 0, top: 0, height: Math.max(0, spot.y) }]} />
            <View style={[styles.mask, { left: 0, right: 0, top: spot.y + spot.height, bottom: 0 }]} />
            <View style={[styles.mask, { left: 0, width: Math.max(0, spot.x), top: spot.y, height: spot.height }]} />
            <View
              style={[
                styles.mask,
                { left: spot.x + spot.width, right: 0, top: spot.y, height: spot.height },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.spotRing,
                { left: spot.x, top: spot.y, width: spot.width, height: spot.height },
              ]}
            />
          </>
        )}

        <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />

        {highlight && (
          <Animated.View
            style={[
              styles.bubble,
              card,
              {
                opacity: pop,
                transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
              },
            ]}
          >
            <View pointerEvents="none" style={[styles.arrow, styles[`arrow_${arrowAbove ? 'up' : 'down'}`], arrowStyle]} />
            <Text style={styles.stepCount}>
              {step + 1}/{STEPS.length}
            </Text>
            <Text style={styles.title}>{def.title}</Text>
            <Text style={styles.text}>{def.text}</Text>
            <View style={styles.actions}>
              <Pressable hitSlop={8} onPress={close}>
                <Text style={styles.skip}>Pular tutorial</Text>
              </Pressable>
              <Pressable
                style={styles.nextBtn}
                onPress={() => {
                  if (isLast) close();
                  else {
                    pop.setValue(0);
                    setStep(step + 1);
                  }
                }}
              >
                <Text style={styles.nextText}>{isLast ? 'Entendi!' : 'Próximo'}</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  mask: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  spotRing: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  bubble: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(40,44,52,0.92)',
    padding: 16,
    paddingTop: 12,
    gap: 6,
  },
  arrow: {
    position: 'absolute',
    width: ARROW,
    height: ARROW,
    borderRadius: 3,
    backgroundColor: 'rgba(40,44,52,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  arrow_up: {
    transform: [{ rotate: '45deg' }],
  },
  arrow_down: {
    transform: [{ rotate: '225deg' }],
  },
  stepCount: {
    fontFamily: 'Inter-Bold',
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
    color: '#FFFFFF',
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
    color: 'rgba(255,255,255,0.85)',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 12,
  },
  skip: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
  },
  nextBtn: {
    backgroundColor: '#1CB0F6',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  nextText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
});
