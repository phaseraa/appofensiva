import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { useFontPreference, FONT_OPTIONS } from '@/hooks/useFontPreference';
import { AVATAR_OPTIONS, FREEZE_COST, MAX_FREEZES } from '@/lib/types';

export function SettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { data, setProfile, setTheme, buyFreeze, theme, streak, isDark } = useHabitData();
  const { fontFamily, setFontFamily } = useFontPreference();
  const [name, setName] = useState(data.profile.name);

  useEffect(() => {
    if (visible) setName(data.profile.name);
  }, [visible, data.profile.name]);

  const canBuy = data.freezes < MAX_FREEZES && data.xp >= FREEZE_COST;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.card }]} onPress={() => {}}>
          <Text style={[styles.sheetTitle, { color: theme.text }]}>Configurações</Text>

          <Text style={[styles.section, { color: theme.textMuted }]}>Perfil</Text>
          <View style={styles.avatarRow}>
            {AVATAR_OPTIONS.map((a) => (
              <Pressable
                key={a}
                style={[
                  styles.avatarOption,
                  { backgroundColor: theme.cardAlt },
                  data.profile.avatar === a && { borderColor: theme.primary, borderWidth: 3 },
                ]}
                onPress={() => setProfile(name, a)}
              >
                <Text style={styles.avatarText}>{a}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={[
              styles.input,
              { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt },
            ]}
            value={name}
            onChangeText={setName}
            placeholder="Seu nome"
            placeholderTextColor={theme.textMuted}
            onEndEditing={() => setProfile(name, data.profile.avatar)}
          />

          <Text style={[styles.section, { color: theme.textMuted }]}>Tema</Text>
          <View style={styles.themeRow}>
            <Pressable
              style={[
                styles.themeButton,
                { borderColor: theme.border },
                !isDark && { backgroundColor: theme.primarySoft, borderColor: theme.primary },
              ]}
              onPress={() => setTheme('light')}
            >
              <Text style={[styles.themeButtonText, { color: theme.text }]}>☀️ Claro</Text>
            </Pressable>
            <Pressable
              style={[
                styles.themeButton,
                { borderColor: theme.border },
                isDark && { backgroundColor: theme.primarySoft, borderColor: theme.primary },
              ]}
              onPress={() => setTheme('dark')}
            >
              <Text style={[styles.themeButtonText, { color: theme.text }]}>🌙 Escuro</Text>
            </Pressable>
          </View>

          <Text style={[styles.section, { color: theme.textMuted }]}>Estilo de Fonte</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.fontRow}
          >
            {FONT_OPTIONS.map((option) => {
              const selected = fontFamily === option.id;
              return (
                <Pressable
                  key={option.id}
                  style={[
                    styles.fontCard,
                    { backgroundColor: theme.cardAlt, borderColor: theme.border },
                    selected && { borderColor: theme.primary, borderWidth: 3 },
                  ]}
                  onPress={() => setFontFamily(option.id)}
                >
                  <Text style={[styles.fontPreview, { fontFamily: option.previewFamily, color: theme.text }]}>
                    {option.label}
                  </Text>
                  {selected && (
                    <Text style={[styles.fontSelected, { color: theme.primary }]}>Selecionada</Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={[styles.section, { color: theme.textMuted }]}>Bloqueios de Ofensiva</Text>
          <View style={[styles.freezeCard, { backgroundColor: theme.blueSoft }]}>
            <Snowflake size={28} color={theme.blue} />
            <Text style={[styles.freezeInfo, { color: theme.text }]}>
              {data.freezes} de {MAX_FREEZES} bloqueios · Ofensiva atual: {streak}
            </Text>
            <Text style={[styles.freezeHint, { color: theme.textMuted }]}>
              Protege sua ofensiva se você perder um dia.
            </Text>
          </View>
          <Pressable
            style={[styles.buyButton, { backgroundColor: canBuy ? theme.primary : theme.track }]}
            onPress={buyFreeze}
            disabled={!canBuy}
          >
            <Text style={[styles.buyButtonText, { color: theme.onPrimary }]}>
              {canBuy ? `Comprar bloqueio (${FREEZE_COST} XP)` : 'XP insuficiente ou limite atingido'}
            </Text>
          </Pressable>

          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={[styles.closeButtonText, { color: theme.blue }]}>Fechar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  sheetTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 22,
  },
  section: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginTop: 6,
  },
  fontRow: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 16,
  },
  fontCard: {
    width: 170,
    borderRadius: 14,
    borderWidth: 2,
    padding: 14,
    gap: 6,
    justifyContent: 'center',
  },
  fontPreview: {
    fontSize: 19,
    lineHeight: 26,
  },
  fontSelected: {
    fontFamily: 'Inter-Bold',
    fontSize: 11,
  },
  avatarRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  avatarOption: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 26,
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  themeButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  themeButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  freezeCard: {
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  freezeInfo: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  freezeHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  buyButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buyButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  closeButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
});
