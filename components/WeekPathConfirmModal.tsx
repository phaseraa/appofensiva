import { Modal, Pressable, StyleSheet, Text, View, Image } from 'react-native';
import { Check, Lock } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { WEEK_RHYTHM_LABELS, type Habit, type WeekRhythm } from '@/lib/types';
import { iconSource } from '@/lib/taskMedia';
import { ADJUST_PASS_COST } from '@/lib/types';

const RHYTHM_OPTIONS: { id: WeekRhythm; hint: string }[] = [
  { id: 'padrao', hint: 'Trilha completa, todos os dias.' },
  { id: 'leve', hint: 'Ritmo leve com 1 dia coringa na semana.' },
  { id: 'bonus', hint: 'Ritmo puxado com nós de bônus.' },
];

interface WeekPathConfirmModalProps {
  visible: boolean;
  theme: ThemeColors;
  habits: Habit[];
  rhythm: WeekRhythm;
  onRhythmChange: (rhythm: WeekRhythm) => void;
  onConfirm: () => void;
  onEdit: () => void;
}

export function WeekPathConfirmModal({
  visible,
  theme,
  habits,
  rhythm,
  onRhythmChange,
  onConfirm,
  onEdit,
}: WeekPathConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onEdit}>
        <Pressable style={[styles.card, { backgroundColor: theme.card }]} onPress={() => {}}>
          <View style={styles.titleRow}>
            <Lock size={20} color={theme.orange} />
            <Text style={[styles.title, { color: theme.text }]}>Confirmar caminho da semana</Text>
          </View>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Prévia da sua trilha ({habits.length} {habits.length === 1 ? 'meta' : 'metas'}):
          </Text>
          <View style={styles.previewList}>
            {habits.map((h) => (
              <View key={h.id} style={[styles.previewRow, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
                <View style={[styles.previewIcon, { backgroundColor: `${h.color}22` }]}>
                  <Image source={iconSource(h.icon)} style={styles.previewIconImage} resizeMode="contain" />
                </View>
                <Text style={[styles.previewName, { color: theme.text }]} numberOfLines={1}>
                  {h.name}
                </Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Ritmo da semana</Text>
          <View style={styles.rhythmRow}>
            {RHYTHM_OPTIONS.map((option) => {
              const selected = rhythm === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[
                    styles.rhythmButton,
                    { borderColor: theme.border, backgroundColor: theme.cardAlt },
                    selected && { borderColor: theme.primary, backgroundColor: theme.primarySoft },
                  ]}
                  onPress={() => onRhythmChange(option.id)}
                >
                  <Text
                    style={[
                      styles.rhythmLabel,
                      { color: theme.textMuted },
                      selected && { color: theme.primaryDark },
                    ]}
                  >
                    {WEEK_RHYTHM_LABELS[option.id]}
                  </Text>
                  <Text style={[styles.rhythmHint, { color: theme.textMuted }]}>{option.hint}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.lockHint, { color: theme.textMuted }]}>
            Ao começar, o caminho fica selado: sem adiar nem deixar tarefas para amanhã. Você terá
            {' '}{ADJUST_PASS_COST} moedas de Passe de Ajuste para 1 troca pontual, sem bônus.
          </Text>

          <View style={styles.actions}>
            <Pressable style={[styles.button, { backgroundColor: theme.cardAlt }]} onPress={onEdit}>
              <Text style={[styles.buttonText, { color: theme.textMuted }]}>Editar metas</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.button3d, { backgroundColor: theme.primary, borderBottomColor: theme.primaryDark }]}
              onPress={onConfirm}
            >
              <Check size={18} color={theme.onPrimary} strokeWidth={3} />
              <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Começar</Text>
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
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: 'rgba(0,0,0,0.08)',
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 19,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginBottom: 8,
  },
  previewList: {
    gap: 6,
    marginBottom: 14,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderRadius: 12,
    padding: 8,
  },
  previewIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewIconImage: { width: 22, height: 22 },
  previewName: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  sectionLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    marginBottom: 6,
  },
  rhythmRow: {
    gap: 8,
    marginBottom: 12,
  },
  rhythmButton: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 10,
    gap: 2,
  },
  rhythmLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  rhythmHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  lockHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    paddingVertical: 13,
  },
  button3d: {
    borderBottomWidth: 4,
  },
  buttonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
});
