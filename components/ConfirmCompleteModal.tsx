import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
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
  habitName,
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
          <View style={[styles.iconWrap, { backgroundColor: theme.orangeSoft }]}>
            <AlertTriangle size={30} color={theme.orange} />
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Concluir "{habitName}"?</Text>
          <Text style={[styles.warning, { color: theme.textMuted }]}>
            Você ganhará XP por essa tarefa, mas ATENÇÃO: depois de confirmar,{' '}
            <Text style={{ fontFamily: 'Inter-Bold', color: theme.red }}>
              não será possível desmarcar
            </Text>{' '}
            — a tarefa fica travada como concluída para sempre.
          </Text>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, { borderColor: theme.border }]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelText, { color: theme.textMuted }]}>Cancelar</Text>
            </Pressable>
            <Pressable
              style={[styles.button, { backgroundColor: theme.primary, borderColor: theme.primary }]}
              onPress={onConfirm}
            >
              <Text style={[styles.confirmText, { color: theme.onPrimary }]}>SIM, EU CONCLUÍ!</Text>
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
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 19,
    textAlign: 'center',
  },
  warning: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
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
  cancelText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  confirmText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
  },
});
