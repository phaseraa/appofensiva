import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { AppHeader } from '@/components/AppHeader';
import { SettingsModal } from '@/components/SettingsModal';
import { HABIT_COLORS, HABIT_ICONS, type Habit } from '@/lib/types';

interface Draft {
  id: string | null;
  name: string;
  icon: string;
  color: string;
}

const emptyDraft: Draft = { id: null, name: '', icon: HABIT_ICONS[0], color: HABIT_COLORS[0] };

export default function MetasScreen() {
  const { data, loading, theme, addHabit, editHabit, removeHabit } = useHabitData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const openNew = () => setDraft(emptyDraft);
  const openEdit = (habit: Habit) =>
    setDraft({ id: habit.id, name: habit.name, icon: habit.icon, color: habit.color });

  const save = () => {
    if (!draft || !draft.name.trim()) return;
    if (draft.id) {
      editHabit(draft.id, draft.name, draft.icon, draft.color);
    } else {
      addHabit(draft.name, draft.icon, draft.color);
    }
    setDraft(null);
  };

  const confirmRemove = (habit: Habit) => {
    Alert.alert('Excluir meta', `Excluir "${habit.name}"? O progresso desse hábito no histórico também será removido.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => removeHabit(habit.id) },
    ]);
  };

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <AppHeader onOpenSettings={() => setSettingsOpen(true)} />
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.text }]}>Minhas metas</Text>
        <Pressable style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={openNew}>
          <Plus size={22} color={theme.onPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {loading ? null : data.habits.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            Você ainda não tem metas. Toque no botão + para criar a primeira.
          </Text>
        ) : (
          data.habits.map((habit) => (
            <View key={habit.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={[styles.iconWrap, { backgroundColor: `${habit.color}22` }]}>
                <Text style={styles.iconText}>{habit.icon}</Text>
              </View>
              <Text style={[styles.cardName, { color: theme.text }]}>{habit.name}</Text>
              <Pressable style={styles.iconButton} onPress={() => openEdit(habit)}>
                <Pencil size={20} color={theme.blue} />
              </Pressable>
              <Pressable style={styles.iconButton} onPress={() => confirmRemove(habit)}>
                <Trash2 size={20} color={theme.red} />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={draft !== null} transparent animationType="fade">
        <Pressable style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]} onPress={() => setDraft(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: theme.card }]} onPress={() => {}}>
            {draft && (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {draft.id ? 'Editar meta' : 'Nova meta'}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt },
                  ]}
                  placeholder="Ex.: Beber 2L de água"
                  placeholderTextColor={theme.textMuted}
                  value={draft.name}
                  onChangeText={(name) => setDraft({ ...draft, name })}
                  maxLength={60}
                />

                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Ícone</Text>
                <View style={styles.optionGrid}>
                  {HABIT_ICONS.map((icon) => (
                    <Pressable
                      key={icon}
                      style={[
                        styles.option,
                        { borderColor: theme.border, backgroundColor: theme.cardAlt },
                        draft.icon === icon && { borderColor: theme.primary, backgroundColor: theme.primarySoft },
                      ]}
                      onPress={() => setDraft({ ...draft, icon })}
                    >
                      <Text style={styles.optionText}>{icon}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Cor</Text>
                <View style={styles.colorRow}>
                  {HABIT_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      style={[
                        styles.colorDot,
                        { backgroundColor: color },
                        draft.color === color && { borderWidth: 3, borderColor: theme.text },
                      ]}
                      onPress={() => setDraft({ ...draft, color })}
                    />
                  ))}
                </View>

                <View style={styles.modalActions}>
                  <Pressable
                    style={[styles.button, { backgroundColor: theme.cardAlt }]}
                    onPress={() => setDraft(null)}
                  >
                    <Text style={[styles.buttonSecondaryText, { color: theme.textMuted }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={save}>
                    <Text style={[styles.buttonPrimaryText, { color: theme.onPrimary }]}>Salvar</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 26,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  cardName: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
  iconButton: {
    padding: 8,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 32,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
    marginBottom: 14,
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  sectionLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginBottom: 8,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  option: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 20,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonPrimaryText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  buttonSecondaryText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
});
