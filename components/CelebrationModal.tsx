import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import LottieView from 'lottie-react-native';
import { Sparkles, Zap } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import type { ThemeColors } from '@/lib/theme';
import { XP_DAY_BONUS, XP_PER_TASK, COINS_PER_TASK, COINS_DAY_BONUS } from '@/lib/types';
import { playWinSound, stopWinSound } from '@/utils/playWinSound';

interface CelebrationModalProps {
  visible: boolean;
  onClose: () => void;
  theme: ThemeColors;
  streak: number;
  xpGained: number;
  taskCount: number;
}

export function CelebrationModal({
  visible,
  onClose,
  theme,
  streak,
  xpGained,
  taskCount,
}: CelebrationModalProps) {
  const playedRef = useRef(false);

  // Dispara o som uma única vez por abertura do modal.
  useEffect(() => {
    if (visible && !playedRef.current) {
      playedRef.current = true;
      playWinSound();
    }
    if (!visible) {
      playedRef.current = false;
      stopWinSound();
    }
  }, [visible]);

  useEffect(() => {
    return () => {
      void stopWinSound();
    };
  }, []); // descarrega ao desmontar

  if (!visible) return null;

  return (
    <Modal visible transparent statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View pointerEvents="none" style={confettiStyle}>
          <LottieView
            source={require('@/assets/animations/Confetti.json')}
            autoPlay
            loop={false}
            style={styles.confettiAnim}
          />
        </View>

        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={[styles.banner, { backgroundColor: theme.yellow, borderColor: '#E5A400' }]}>
            <View style={[styles.bannerEdge, { backgroundColor: '#E5A400' }]} />
            <View style={[styles.bannerEdgeRight, { backgroundColor: '#E5A400' }]} />
            <Sparkles size={16} color="#FFFFFF" fill="#FFFFFF" style={styles.bannerStarLeft} />
            <Text style={styles.bannerText}>Parabéns</Text>
            <Sparkles size={16} color="#FFFFFF" fill="#FFFFFF" style={styles.bannerStarRight} />
          </View>

          <Text style={[styles.subtitle, { color: theme.text }]}>
            Tarefas concluídas com sucesso!
          </Text>

          <LottieView
            source={require('@/assets/animations/gatoatemais.json')}
            autoPlay
            loop
            style={styles.catWave}
          />

          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.orangeSoft }]}>
              <Zap size={22} color={theme.orange} fill={theme.orange} />
              <Text style={[styles.statValue, { color: theme.text }]}>Ofensiva</Text>
              <Text style={[styles.statNumber, { color: theme.orange }]}>{streak} dia(s)</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.primarySoft }]}>
              <Zap size={22} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.text }]}>XP no dia</Text>
              <Text style={[styles.statNumber, { color: theme.primaryDark }]}>
                +{xpGained} XP
              </Text>
            </View>
          </View>

          <Text style={[styles.detail, { color: theme.textMuted }]}>
            {taskCount} meta{taskCount !== 1 ? 's' : ''} concluída{taskCount !== 1 ? 's' : ''} ·{' '}
            +{XP_PER_TASK} XP · +{COINS_PER_TASK} moedas por tarefa · +{XP_DAY_BONUS} XP e +{COINS_DAY_BONUS} moedas de bônus do dia
          </Text>

          <Pressable
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={() => {
              stopWinSound();
              onClose();
            }}
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>CONTINUAR!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const confettiStyle: ViewStyle = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 1,
  elevation: 1,
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    gap: 14,
    zIndex: 10,
  },
  confettiAnim: {
    width: '100%',
    height: '100%',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 26,
    borderWidth: 2,
    paddingHorizontal: 28,
    paddingVertical: 8,
    marginBottom: -28,
    transform: [{ rotate: '-3deg' }],
    shadowColor: '#E5A400',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  bannerEdge: {
    position: 'absolute',
    left: -14,
    top: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  bannerEdgeRight: {
    position: 'absolute',
    right: -14,
    top: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  bannerStarLeft: {
    marginLeft: -6,
  },
  bannerStarRight: {
    marginRight: -6,
  },
  bannerText: {
    fontFamily: 'GreatVibes_400Regular',
    fontSize: 46,
    lineHeight: 56,
    color: '#FFFFFF',
  },
  subtitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 14,
  },
  catWave: {
    width: 140,
    height: 140,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 6,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  statNumber: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 18,
  },
  detail: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  button: {
    alignSelf: 'stretch',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
});
