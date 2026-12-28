import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TUTORIAL_KEY = '@rastreador-habitos:tutorial-v1';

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

interface TutorialStep {
  title: string;
  text: string;
  bubble: ViewStyle;
  arrow: ViewStyle;
}

const STEPS: TutorialStep[] = [
  {
    title: 'Ofensiva e XP',
    text: 'Acompanhe sua ofensiva diária de fogo e os raios (XP) que você ganha ao concluir metas.',
    bubble: { top: 132, left: 20, right: 20 },
    arrow: { top: -7, left: '50%' },
  },
  {
    title: 'Conheça a Clove',
    text: 'Esta é a Clove! Você pode arrastar ela pela tela e tocar nela para ouvir um miado.',
    bubble: { top: 272, left: 20, right: 20 },
    arrow: { top: -7, left: '50%' },
  },
  {
    title: 'Conclua suas metas',
    text: 'Toque em uma meta para concluir. Se quiser lembrar o nome dela, o balão aparece ao tocar.',
    bubble: { top: '40%', left: 24, right: 24 },
    arrow: { bottom: -7, left: '50%' },
  },
  {
    title: 'A aba da Clove',
    text: 'Aqui você acompanha o estado da Clove e suas interações.',
    bubble: { bottom: 104, left: 60, right: 60 },
    arrow: { bottom: -7, left: '50%' },
  },
  {
    title: 'Loja da Clove',
    text: 'Use suas Clove Coins aqui para comprar itens como o Escudo da Clove e Poção de XP em Dobro.',
    bubble: { bottom: 104, left: 60, right: 24 },
    arrow: { bottom: -7, right: 42 },
  },
];

export function OnboardingTutorial({ visible, onFinish }: { visible: boolean; onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const backdrop = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setStep(0);
      Animated.timing(backdrop, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible, backdrop]);

  // Pop do balão a cada troca de passo.
  useEffect(() => {
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [step, pop]);

  const close = () => {
    Animated.timing(backdrop, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      void writeTutorialSeen();
      onFinish();
    });
  };

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.backdrop, { opacity: backdrop }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />
        <Animated.View
          style={[
            styles.bubble,
            current.bubble,
            {
              opacity: pop,
              transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
            },
          ]}
        >
          <View pointerEvents="none" style={[styles.arrow, current.arrow]} />
          <Text style={styles.stepCount}>
            {step + 1}/{STEPS.length}
          </Text>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.text}>{current.text}</Text>
          <View style={styles.actions}>
            <Pressable hitSlop={8} onPress={close}>
              <Text style={styles.skip}>Pular tutorial</Text>
            </Pressable>
            <Pressable
              style={styles.nextBtn}
              onPress={() => (isLast ? close() : setStep(step + 1))}
            >
              <Text style={styles.nextText}>{isLast ? 'Entendi!' : 'Próximo'}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  bubble: {
    position: 'absolute',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 16,
    paddingTop: 12,
    gap: 6,
  },
  arrow: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    transform: [{ rotate: '45deg' }],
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
