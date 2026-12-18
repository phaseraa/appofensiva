import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { Gift, Zap } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { XP_DAILY_REWARD } from '@/lib/types';

interface DailyRewardModalProps {
  visible: boolean;
  onClose: () => void;
  theme: ThemeColors;
  streak: number;
}

export function DailyRewardModal({ visible, onClose, theme, streak }: DailyRewardModalProps) {
  if (!visible) return null;

  return (
    <Modal visible transparent statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={[styles.badge, { backgroundColor: theme.orange, borderColor: '#E5A400' }]}>
            <Gift size={22} color="#FFFFFF" />
            <Text style={styles.badgeText}>RECOMPENSA DIÁRIA</Text>
          </View>

          <LottieView
            source={require('@/assets/animations/gift.json')}
            autoPlay
            loop
            style={styles.giftAnim}
          />

          <Text style={[styles.title, { color: theme.text }]}>Bem-vindo de volta!</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Dia {streak > 0 ? `${streak} de ofensiva · ` : ''}presente resgatado. Volte amanhã para
            receber outro!
          </Text>

          <View style={[styles.xpPill, { backgroundColor: theme.primarySoft }]}>
            <Zap size={20} color={theme.primary} fill={theme.primary} />
            <Text style={[styles.xpText, { color: theme.primaryDark }]}>+{XP_DAILY_REWARD} XP</Text>
          </View>

          <Pressable
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={onClose}
          >
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>RESGATAR!</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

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
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 24,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginBottom: 4,
    transform: [{ rotate: '-2deg' }],
    shadowColor: '#E5A400',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  badgeText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
    letterSpacing: 0.5,
    color: '#FFFFFF',
  },
  giftAnim: {
    width: 140,
    height: 140,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  xpText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 16,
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
