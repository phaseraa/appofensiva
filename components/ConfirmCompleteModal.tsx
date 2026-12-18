import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import LottieView from 'lottie-react-native';
import type { ThemeColors } from '@/lib/theme';

interface ConfirmCompleteModalProps {
  visible: boolean;
  habitName: string;
  theme: ThemeColors;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmCompleteModal({
  visible,
  theme,
  onConfirm,
  onCancel,
}: ConfirmCompleteModalProps) {
  if (!visible) return null;

  return (
    <Modal visible transparent statusBarTranslucent>
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onCancel}>
        <Pressable
          style={[styles.card, { backgroundColor: theme.card }]}
          onPress={() => {}}
        >
          <LottieView
            source={require('@/assets/animations/gatopensando.json')}
            autoPlay
            loop
            style={styles.cat}
          />
          <Text style={[styles.title, { color: theme.text }]}>Certeza que terminou tudo??</Text>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, { borderColor: theme.border }]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelText, { color: theme.textMuted }]}>NAO, cancelar</Text>
            </Pressable>
            <Pressable
              style={[
                styles.button,
                styles.button3d,
                { backgroundColor: theme.primary, borderBottomColor: theme.primaryDark },
              ]}
              onPress={onConfirm}
            >
              <Text style={[styles.confirmText, { color: theme.onPrimary }]}>SIM, terminei</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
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
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    gap: 14,
  },
  cat: {
    width: 120,
    height: 120,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
    textAlign: 'center',
    lineHeight: 27,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 6,
  },
  button: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
  button3d: {
    borderBottomWidth: 4,
  },
  cancelText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  confirmText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 15,
  },
});
