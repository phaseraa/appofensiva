import { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Camera, Snowflake } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useHabitData } from '@/hooks/useHabitData';
import { useFontPreference, FONT_OPTIONS } from '@/hooks/useFontPreference';
import { FREEZE_COST, MAX_FREEZES } from '@/lib/types';

export function SettingsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { data, setProfile, setProfilePhoto, setTheme, buyFreeze, theme, streak, isDark } = useHabitData();
  const { fontFamily, setFontFamily } = useFontPreference();
  const [name, setName] = useState(data.profile.name);
  const [username, setUsername] = useState(data.profile.username);

  useEffect(() => {
    if (visible) {
      setName(data.profile.name);
      setUsername(data.profile.username);
    }
  }, [visible, data.profile.name, data.profile.username]);

  const canBuy = data.freezes < MAX_FREEZES && data.xp >= FREEZE_COST;

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher uma foto de perfil.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setProfilePhoto(result.assets[0].uri);
    }
  };

  const saveProfile = () => {
    setProfile(name, username);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.card }]} onPress={() => {}}>
          <Text style={[styles.sheetTitle, { color: theme.text }]}>Configurações</Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
            scrollEventThrottle={32}
          >
            <Text style={[styles.section, { color: theme.textMuted }]}>Perfil</Text>
            <View style={styles.photoSection}>
              <Pressable onPress={pickPhoto} style={styles.photoRing}>
                {data.profile.photoUri ? (
                  <Image source={{ uri: data.profile.photoUri }} style={styles.photo} />
                ) : (
                  <View style={[styles.photoPlaceholder, { backgroundColor: theme.primarySoft }]}>
                    <Text style={[styles.photoInitial, { color: theme.primaryDark }]}>
                      {(data.profile.name.trim()[0] ?? 'A').toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={[styles.photoBadge, { backgroundColor: theme.primary }]}>
                  <Camera size={16} color={theme.onPrimary} />
                </View>
              </Pressable>
              <Text style={[styles.photoHint, { color: theme.textMuted }]}>
                Toque para escolher uma foto da galeria
              </Text>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Nome</Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt },
              ]}
              value={name}
              onChangeText={setName}
              placeholder="Seu nome"
              placeholderTextColor={theme.textMuted}
            />

            <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>@usuário</Text>
            <TextInput
              style={[
                styles.input,
                { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt },
              ]}
              value={username}
              onChangeText={(t) => setUsername(t.replace(/\s/g, ''))}
              autoCapitalize="none"
              placeholder="ex: joao_silva"
              placeholderTextColor={theme.textMuted}
            />

            <Pressable
              style={[styles.saveButton, { backgroundColor: theme.primary }]}
              onPress={saveProfile}
            >
              <Text style={[styles.saveButtonText, { color: theme.onPrimary }]}>Salvar perfil</Text>
            </Pressable>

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
                <Text style={[styles.themeButtonText, { color: theme.text }]}>Claro</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.themeButton,
                  { borderColor: theme.border },
                  isDark && { backgroundColor: theme.primarySoft, borderColor: theme.primary },
                ]}
                onPress={() => setTheme('dark')}
              >
                <Text style={[styles.themeButtonText, { color: theme.text }]}>Escuro</Text>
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
          </ScrollView>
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
    maxHeight: '88%',
    flexShrink: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
    gap: 12,
    flexGrow: 1,
  },
  sheetTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  section: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginTop: 6,
  },
  photoSection: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  photoRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: 108,
    height: 108,
    borderRadius: 54,
  },
  photoPlaceholder: {
    width: 108,
    height: 108,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoInitial: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 40,
  },
  photoBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  photoHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    textAlign: 'center',
  },
  fieldLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    marginTop: 4,
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  saveButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 15,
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
