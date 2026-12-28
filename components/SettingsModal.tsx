import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import { Camera, ChevronDown, ChevronUp, Pencil, Plus, Trash2, AlertTriangle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import LottieView from 'lottie-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { useWallpaper, WALLPAPER_OPTIONS } from '@/hooks/useWallpaperPreference';
import { ADJUST_PASS_COST, HABIT_COLORS, HABIT_ICONS, type Habit } from '@/lib/types';
import { iconSource } from '@/lib/taskMedia';

type SettingsTab = 'perfil' | 'aparencia' | 'metas';

interface Draft {
  id: string | null;
  name: string;
  icon: string;
  color: string;
}

const emptyDraft: Draft = { id: null, name: '', icon: HABIT_ICONS[0], color: HABIT_COLORS[0] };

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'perfil', label: 'Perfil' },
  { id: 'aparencia', label: 'Aparência' },
  { id: 'metas', label: 'Metas' },
];

export function SettingsModal({
  visible,
  onClose,
  onReplayTutorial,
}: {
  visible: boolean;
  onClose: () => void;
  onReplayTutorial?: () => void;
}) {
  const { theme, resetAllData } = useHabitData();
  const [tab, setTab] = useState<SettingsTab>('perfil');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (visible) setTab('perfil');
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Pressable style={[styles.backdrop, { backgroundColor: theme.overlay }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.card }]} onPress={() => {}}>
          <Text style={[styles.sheetTitle, { color: theme.text }]}>Configurações</Text>

          <View style={styles.tabRow}>
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <Pressable
                  key={t.id}
                  style={[
                    styles.tabButton,
                    { backgroundColor: theme.cardAlt },
                    active && { backgroundColor: theme.primary },
                  ]}
                  onPress={() => setTab(t.id)}
                >
                  <Text style={[styles.tabText, { color: active ? theme.onPrimary : theme.textMuted }]}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {tab === 'perfil' && (
            <>
              <PerfilTab />
              {onReplayTutorial && (
                <Pressable
                  style={[styles.replayButton, { borderColor: theme.border }]}
                  onPress={onReplayTutorial}
                >
                  <Text style={[styles.replayText, { color: theme.textMuted }]}>
                    Ver tutorial novamente
                  </Text>
                </Pressable>
              )}
              <View style={[styles.dangerZone, { borderColor: theme.red }]}>
                <View style={styles.dangerHeader}>
                  <AlertTriangle size={16} color={theme.red} />
                  <Text style={[styles.dangerTitle, { color: theme.red }]}>Zona de Perigo</Text>
                </View>
                <Text style={[styles.dangerHint, { color: theme.textMuted }]}>
                Ações irreversíveis. Leia com atenção antes de confirmar.
                </Text>
                <Pressable
                  style={[styles.dangerButton, { borderColor: theme.red }]}
                  onPress={() => setResetConfirmOpen(true)}
                >
                  <Text style={[styles.dangerButtonText, { color: theme.red }]}>Resetar app e dados</Text>
                </Pressable>
              </View>
            </>
          )}
          {tab === 'aparencia' && <AparenciaTab />}
          {tab === 'metas' && <MetasTab onClose={onClose} />}
        </Pressable>
      </Pressable>

      <Modal visible={resetConfirmOpen} transparent animationType="fade">
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}
          onPress={() => setResetConfirmOpen(false)}
        >
          <Pressable style={[styles.modalCard, { backgroundColor: theme.card }]} onPress={() => {}}>
            <Text style={[styles.modalTitle, { color: theme.red }]}>Resetar app e dados?</Text>
            <Text style={[styles.deleteWarning, { color: theme.textMuted }]}>
              Essa ação apaga PERMANENTEMENTE sua conta, metas, XP, ofensiva, histórico e
              todas as alterações. Depois de confirmar, não há como recuperar nada.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.button, { backgroundColor: theme.cardAlt }]}
                onPress={() => setResetConfirmOpen(false)}
              >
                <Text style={[styles.buttonSecondaryText, { color: theme.textMuted }]}>Cancelar</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.button3d, { backgroundColor: theme.red, borderBottomColor: theme.red }]}
                onPress={() => {
                  setResetConfirmOpen(false);
                  onClose();
                  resetAllData();
                }}
              >
                <Text style={[styles.buttonPrimaryText, { color: '#FFFFFF' }]}>Apagar tudo</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}

function SettingsScroll({ children, extraPadding }: { children: React.ReactNode; extraPadding?: number }) {
  const { theme } = useHabitData();
  const [canScroll, setCanScroll] = useState(false);
  const arrowOpacity = useRef(new Animated.Value(0)).current;
  const arrowAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (canScroll) {
      arrowAnim.current?.stop();
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(arrowOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
          Animated.timing(arrowOpacity, { toValue: 0.25, duration: 600, useNativeDriver: true }),
        ]),
      );
      arrowAnim.current = loop;
      loop.start();
    } else {
      arrowAnim.current?.stop();
      arrowAnim.current = null;
      arrowOpacity.setValue(0);
    }
    return () => arrowAnim.current?.stop();
  }, [canScroll, arrowOpacity]);

  return (
    <View style={styles.scrollWrap}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, extraPadding != null && { paddingBottom: extraPadding }]}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        scrollEventThrottle={32}
        onScroll={(e) => {
          const { contentSize, contentOffset, layoutMeasurement } = e.nativeEvent;
          const padding = extraPadding ?? 60;
          const maxOffset = Math.max(0, contentSize.height + padding - layoutMeasurement.height);
          setCanScroll(contentOffset.y < maxOffset - 8);
        }}
      >
        {children}
      </ScrollView>
      {canScroll && (
        <Animated.View
          pointerEvents="none"
          style={[styles.scrollArrow, { opacity: arrowOpacity, backgroundColor: theme.card }]}
        >
          <ChevronDown size={22} color={theme.primary} />
        </Animated.View>
      )}
    </View>
  );
}

function PerfilTab() {
  const { data, setProfile, setProfilePhoto, theme } = useHabitData();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(data.profile.name);
  const [username, setUsername] = useState(data.profile.username);

  useEffect(() => {
    if (!editing) {
      setName(data.profile.name);
      setUsername(data.profile.username);
    }
  }, [data.profile.name, data.profile.username, editing]);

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
      quality: 0.5,
    });
    if (!result.canceled && result.assets.length > 0) {
      setProfilePhoto(result.assets[0].uri);
    }
  };

  const startEditing = () => {
    setName(data.profile.name);
    setUsername(data.profile.username);
    setEditing(true);
  };

  const saveProfile = () => {
    setProfile(name, username);
    setEditing(false);
  };

  if (!editing) {
    return (
      <SettingsScroll>
        <View style={[styles.profileCard, { borderColor: theme.border }]}>
          <View style={[styles.photoRingStatic, { borderColor: theme.border }]}>
            {data.profile.photoUri ? (
              <Image source={{ uri: data.profile.photoUri }} style={styles.photo} />
            ) : (
              <View style={[styles.photoPlaceholder, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.photoInitial, { color: theme.primaryDark }]}>
                  {(data.profile.name.trim()[0] ?? 'A').toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.text }]} numberOfLines={1}>
              {data.profile.name}
            </Text>
            <Text style={[styles.profileUsername, { color: theme.textMuted }]} numberOfLines={1}>
              @{data.profile.username}
            </Text>
          </View>
        </View>

        <Pressable style={[styles.saveButton, { backgroundColor: theme.primary }]} onPress={startEditing}>
          <Text style={[styles.saveButtonText, { color: theme.onPrimary }]}>Editar Perfil</Text>
        </Pressable>
      </SettingsScroll>
    );
  }

  return (
    <SettingsScroll>
      <View style={styles.photoSection}>
        <Pressable onPress={pickPhoto} style={styles.photoRing}>
          {data.profile.photoUri ? (
            <Image source={{ uri: data.profile.photoUri }} style={styles.photo} />
          ) : (
            <View style={[styles.photoPlaceholder, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.photoInitial, { color: theme.primaryDark }]}>
                {(name.trim()[0] ?? 'A').toUpperCase()}
              </Text>
            </View>
          )}
          <View style={[styles.photoBadge, { backgroundColor: theme.primary }]}>
            <Camera size={16} color={theme.onPrimary} />
          </View>
        </Pressable>
        <Text style={[styles.photoHint, { color: theme.textMuted }]}>Toque para escolher uma foto da galeria</Text>
      </View>

      <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Nome</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt }]}
        value={name}
        onChangeText={setName}
        placeholder="Seu nome"
        placeholderTextColor={theme.textMuted}
      />

      <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>@usuário</Text>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt }]}
        value={username}
        onChangeText={(t) => setUsername(t.replace(/\s/g, ''))}
        autoCapitalize="none"
        placeholder="ex: joao_silva"
        placeholderTextColor={theme.textMuted}
      />

      <Pressable style={[styles.saveButton, { backgroundColor: theme.primary }]} onPress={saveProfile}>
        <Text style={[styles.saveButtonText, { color: theme.onPrimary }]}>Salvar Perfil</Text>
      </Pressable>
    </SettingsScroll>
  );
}

function AparenciaTab() {
  const { setTheme, theme, data } = useHabitData();
  const { wallpaper, setWallpaper, setGalleryWallpaper, scrimIntensity, setScrimIntensity } = useWallpaper();

  const pickWallpaper = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher um plano de fundo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets.length > 0) {
      setGalleryWallpaper(result.assets[0].uri);
    }
  };

  return (
    <SettingsScroll>
      <Text style={[styles.section, { color: theme.textMuted }]}>Plano de Fundo</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.wallpaperRow}>
        {WALLPAPER_OPTIONS.map((option) => {
          const selected = wallpaper.id === option.id;
          return (
            <Pressable
              key={option.id}
              style={[styles.wallpaperThumb, { borderColor: theme.border }, selected && { borderWidth: 3, borderColor: theme.primary }]}
              onPress={() => setWallpaper(option.id)}
            >
              <Image source={option.source} style={styles.wallpaperImage} resizeMode="cover" />
              <View style={styles.wallpaperLabelWrap}>
                <Text style={[styles.wallpaperLabel, { color: theme.text }]}>{option.label}</Text>
                {selected && <Text style={[styles.wallpaperSelected, { color: theme.primary }]}>Selecionado</Text>}
              </View>
            </Pressable>
          );
        })}

        <Pressable
          style={[styles.wallpaperThumb, styles.wallpaperAdd, { borderColor: theme.border }, wallpaper.id === 'galeria' && { borderWidth: 3, borderColor: theme.primary }]}
          onPress={pickWallpaper}
        >
          <Plus size={28} color={theme.primary} />
          <Text style={[styles.wallpaperPadraoText, { color: theme.textMuted }]}>Galeria</Text>
        </Pressable>
      </ScrollView>

      <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Escurecer o plano de fundo</Text>
      <Slider
        minimumValue={0}
        maximumValue={1}
        step={0.05}
        value={scrimIntensity}
        onValueChange={setScrimIntensity}
        minimumTrackTintColor={theme.primary}
        maximumTrackTintColor={theme.border}
        style={styles.scrimSlider}
      />

      <Text style={[styles.section, { color: theme.textMuted }]}>Tema</Text>
      <View style={styles.themeRow}>
        {([
          { id: 'system', label: 'Sistema' },
          { id: 'light', label: 'Claro' },
          { id: 'dark', label: 'Escuro' },
        ] as const).map(({ id, label }) => (
          <Pressable
            key={id}
            style={[
              styles.themeButton,
              { borderColor: theme.border },
              data.theme === id && { backgroundColor: theme.primarySoft, borderColor: theme.primary },
            ]}
            onPress={() => setTheme(id)}
          >
            <Text style={[styles.themeButtonText, { color: theme.text }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </SettingsScroll>
  );
}

function MetasTab({ onClose, weekEventPulse }: { onClose: () => void; weekEventPulse?: (event: 'locked' | 'adjust') => void }) {
  const {
    data, loading, theme, addHabit, editHabit, removeHabit, moveHabit,
    weekLocked, weekKey, lockWeek, weekPathStatus, weekRhythm, adjustPassUsed, useAdjustPass,
  } = useHabitData();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);
  const [generating, setGenerating] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [passHabit, setPassHabit] = useState<Habit | null>(null);
  const [passDraft, setPassDraft] = useState<Draft | null>(null);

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

  const confirmRemove = (habit: Habit) => setPendingDelete(habit);

  // Gera a trilha da semana: tranca as metas, mostra o carregamento
  // "Criando seu caminho com a Clove..." e fecha as configurações.
  const generateWeek = () => {
    if (data.habits.length === 0) return;
    lockWeek();
    weekEventPulse?.('locked');
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      onClose();
    }, 1500);
  };

  const canEdit = !weekLocked;
  const passAvailable = weekPathStatus === 'locked' && !adjustPassUsed;

  return (
    <View style={styles.metasWrap}>
      {generating && <GeneratingOverlay theme={theme} />}
      {!canEdit && (
        <View style={[styles.weekLockBanner, { backgroundColor: theme.blueSoft, borderColor: theme.border }]}
        >
          <Text style={[styles.weekLockText, { color: theme.textMuted }]} numberOfLines={2}>
            {weekPathStatus === 'locked'
              ? 'Caminho selado 🔒 Mudanças nas metas valem só para a próxima semana.'
              : 'Semana ativa 🔒 As metas estão trancadas até a próxima virada (domingo).'}
          </Text>
        </View>
      )}
      <SettingsScroll extraPadding={96}>
        {loading ? null : data.habits.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            Você ainda não tem metas. Toque no botão + para criar a primeira.
          </Text>
        ) : (
          data.habits.map((habit, index) => (
            <View key={habit.id} style={[styles.metasCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <View style={[styles.iconWrap, { backgroundColor: `${habit.color}22` }]}>
                <Image source={iconSource(habit.icon)} style={styles.iconImage} resizeMode="contain" />
              </View>
              <Text style={[styles.metasCardName, { color: theme.text }]}>{habit.name}</Text>
              <View style={styles.moveCol} pointerEvents="box-none">
                <Pressable
                  hitSlop={6}
                  disabled={!canEdit || index === 0}
                  onPress={() => moveHabit(habit.id, -1)}
                >
                  <ChevronUp size={18} color={!canEdit || index === 0 ? theme.track : theme.textMuted} />
                </Pressable>
                <Pressable
                  hitSlop={6}
                  disabled={!canEdit || index === data.habits.length - 1}
                  onPress={() => moveHabit(habit.id, 1)}
                >
                  <ChevronDown
                    size={18}
                    color={!canEdit || index === data.habits.length - 1 ? theme.track : theme.textMuted}
                  />
                </Pressable>
              </View>
              <Pressable
                style={styles.iconButton}
                disabled={!canEdit}
                onPress={() => openEdit(habit)}
              >
                <Pencil size={20} color={canEdit ? theme.blue : theme.track} />
              </Pressable>
              <Pressable style={styles.iconButton} hitSlop={6} disabled={!canEdit} onPress={() => confirmRemove(habit)}>
                <Trash2 size={20} color={canEdit ? theme.red : theme.track} />
              </Pressable>
            </View>
          ))
        )}
      </SettingsScroll>

      {canEdit ? (
        <Pressable style={[styles.metasFab, { backgroundColor: theme.primary }]} onPress={openNew}>
          <Plus size={24} color={theme.onPrimary} />
        </Pressable>
      ) : null}
      {canEdit && data.habits.length > 0 ? (
        <Pressable
          style={[styles.generateButton, { backgroundColor: theme.primary }]}
          onPress={generateWeek}
        >
          <Text style={[styles.generateButtonText, { color: theme.onPrimary }]}>
            {weekKey ? 'Regerar semana' : 'Criar caminho da semana'}
          </Text>
        </Pressable>
      ) : null}

      {passAvailable && data.habits.length > 0 ? (
        <Pressable
          style={[styles.passButton, { backgroundColor: theme.orange, borderBottomColor: theme.primaryDark }]}
          onPress={() => {
            setPassHabit(null);
            setPassOpen(true);
          }}
        >
          <Text style={[styles.passText, { color: theme.onPrimary }]}>
            Passe de Ajuste ({ADJUST_PASS_COST} moedas) · 1 restante
          </Text>
        </Pressable>
      ) : null}
      {weekPathStatus === 'locked' && adjustPassUsed ? (
        <Text style={[styles.passUsedText, { color: theme.textMuted }]} numberOfLines={1}>
          Passe de Ajuste da semana já usado.
        </Text>
      ) : null}

      <Modal visible={pendingDelete !== null} transparent animationType="fade">
        <Pressable style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]} onPress={() => setPendingDelete(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: theme.card }]} onPress={() => {}}>
            {pendingDelete && (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Excluir meta?</Text>
                <Text style={[styles.deleteWarning, { color: theme.textMuted }]}>
                  Você tem certeza que deseja excluir "{pendingDelete.name}"? Essa ação é definitiva:
                  {'\n'}não será possível recuperar a meta nem o progresso dela depois.
                </Text>
                <View style={styles.modalActions}>
                  <Pressable style={[styles.button, { backgroundColor: theme.cardAlt }]} onPress={() => setPendingDelete(null)}>
                    <Text style={[styles.buttonSecondaryText, { color: theme.textMuted }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.button, styles.button3d, { backgroundColor: theme.red, borderBottomColor: theme.red }]}
                    onPress={() => {
                      removeHabit(pendingDelete.id);
                      setPendingDelete(null);
                    }}
                  >
                    <Text style={[styles.buttonPrimaryText, { color: '#FFFFFF' }]}>Excluir</Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={passOpen} transparent animationType="fade">
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}
          onPress={() => {
            setPassOpen(false);
            setPassHabit(null);
            setPassDraft(null);
          }}
        >
          <Pressable style={[styles.modalCard, { backgroundColor: theme.card }]} onPress={() => {}}>
            {!passHabit ? (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Passe de Ajuste</Text>
                <Text style={[styles.deleteWarning, { color: theme.textMuted }]}>
                  Única troca pontual da semana ({ADJUST_PASS_COST} moedas, sem bônus no nó):
                  escolha a meta a remover e a nova no lugar. Sem adiar para amanhã.
                </Text>
                {data.habits.map((habit) => (
                  <Pressable
                    key={habit.id}
                    style={[
                      styles.passTarget,
                      { backgroundColor: theme.cardAlt, borderColor: theme.border },
                      passHabit?.id === habit.id && { borderColor: theme.primary },
                    ]}
                    onPress={() => setPassHabit(habit)}
                  >
                    <Text style={[styles.passTargetText, { color: theme.text }]} numberOfLines={1}>
                      {habit.name}
                    </Text>
                  </Pressable>
                ))}
                <View style={styles.modalActions}>
                  <Pressable
                    style={[styles.button, { backgroundColor: theme.cardAlt }]}
                    onPress={() => {
                      setPassOpen(false);
                      setPassHabit(null);
                    }}
                  >
                    <Text style={[styles.buttonSecondaryText, { color: theme.textMuted }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.button, { backgroundColor: passHabit ? theme.orange : theme.track }]}
                    disabled={!passHabit}
                    onPress={() => setPassDraft(emptyDraft)}
                  >
                    <Text style={[styles.buttonPrimaryText, { color: passHabit ? theme.onPrimary : theme.textMuted }]}>
                      Escolher nova
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Nova meta no lugar de "{passHabit.name}"</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt }]}
                  placeholder="Escreva aqui"
                  placeholderTextColor={theme.textMuted}
                  value={passDraft?.name ?? ''}
                  onChangeText={(name) => setPassDraft((d) => ({ ...(d ?? emptyDraft), name }))}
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
                        passDraft?.icon === icon && { borderColor: theme.primary, backgroundColor: theme.primarySoft },
                      ]}
                      onPress={() => setPassDraft((d) => ({ ...(d ?? emptyDraft), icon }))}
                    >
                      <Image source={iconSource(icon)} style={styles.optionIcon} resizeMode="contain" />
                    </Pressable>
                  ))}
                </View>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Cor</Text>
                <View style={styles.colorRow}>
                  {HABIT_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      style={[styles.colorDot, { backgroundColor: color }, passDraft?.color === color && { borderWidth: 3, borderColor: theme.text }]}
                      onPress={() => setPassDraft((d) => ({ ...(d ?? emptyDraft), color }))}
                    />
                  ))}
                </View>
                <View style={styles.modalActions}>
                  <Pressable style={[styles.button, { backgroundColor: theme.cardAlt }]} onPress={() => setPassDraft(null)}>
                    <Text style={[styles.buttonSecondaryText, { color: theme.textMuted }]}>Voltar</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.button,
                      styles.button3d,
                      { backgroundColor: passDraft?.name?.trim() ? theme.orange : theme.track, borderBottomColor: passDraft?.name?.trim() ? theme.primaryDark : theme.track },
                    ]}
                    disabled={!passDraft?.name?.trim()}
                    onPress={() => {
                      if (!passDraft?.name?.trim() || !passHabit) return;
                      const ok = useAdjustPass(passHabit.id, passDraft.name, passDraft.icon, passDraft.color);
                      if (ok) weekEventPulse?.('adjust');
                      setPassOpen(false);
                      setPassHabit(null);
                      setPassDraft(null);
                    }}
                  >
                    <Text style={[styles.buttonPrimaryText, { color: passDraft?.name?.trim() ? theme.onPrimary : theme.textMuted }]}>
                      Trocar
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={draft !== null} transparent animationType="fade">
        <Pressable style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]} onPress={() => setDraft(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: theme.card }]} onPress={() => {}}>
            {draft && (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{draft.id ? 'Editar meta' : 'Nova meta'}</Text>
                <TextInput
                  style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.cardAlt }]}
                  placeholder="Escreva aqui"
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
                      <Image source={iconSource(icon)} style={styles.optionIcon} resizeMode="contain" />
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
                  <Pressable style={[styles.button, { backgroundColor: theme.cardAlt }]} onPress={() => setDraft(null)}>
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
    </View>
  );
}

function GeneratingOverlay({ theme }: { theme: ReturnType<typeof useHabitData>['theme'] }) {
  return (
    <View style={[styles.generatingOverlay, { backgroundColor: theme.overlay }]} pointerEvents="auto">
      <LottieView
        source={require('@/assets/animations/gatofundo.json')}
        autoPlay
        loop
        style={styles.generatingLottie}
      />
      <Text style={[styles.generatingText, { color: theme.text }]}>Criando seu caminho com a Clove...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    flexShrink: 1,
  },
  sheetTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  tabButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
  },
  scrollWrap: {
    flex: 1,
    minHeight: 320,
  },
  scroll: { flexGrow: 1 },
  scrollContent: { padding: 20, paddingBottom: 60, gap: 12, flexGrow: 1 },
  scrollArrow: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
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
  photoRingStatic: {
    width: 96,
    height: 96,
    borderRadius: 48,
    overflow: 'hidden',
    borderWidth: 2,
  },
  photo: { width: 96, height: 96, borderRadius: 48 },
  photoPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoInitial: { fontFamily: 'Inter-ExtraBold', fontSize: 36 },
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  profileName: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
  },
  profileUsername: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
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
  themeRow: { flexDirection: 'row', gap: 12 },
  themeButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  themeButtonText: { fontFamily: 'Inter-Bold', fontSize: 15 },
  wallpaperThumb: {
    width: 112,
    height: 168,
    borderRadius: 14,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallpaperRow: { flexDirection: 'row', gap: 10, paddingRight: 16, alignItems: 'center' },
  wallpaperPadraoText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    textAlign: 'center',
  },
  wallpaperAdd: { gap: 6, borderStyle: 'dashed' },
  wallpaperImage: { position: 'absolute', width: '100%', height: '100%' },
  wallpaperLabelWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 6,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
  },
  wallpaperLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
  },
  wallpaperSelected: {
    fontFamily: 'Inter-Bold',
    fontSize: 10,
  },
  scrimSlider: {
    width: '100%',
    height: 36,
  },
  freezeCard: { borderRadius: 16, padding: 14, gap: 4 },
  freezeInfo: { fontFamily: 'Inter-Bold', fontSize: 14 },
  freezeHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  metasWrap: { flex: 1 },
  passButton: {
    position: 'absolute',
    left: 20,
    bottom: 84,
    right: 20,
    borderRadius: 18,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
    elevation: 5,
  },
  passText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
  },
  passUsedText: {
    position: 'absolute',
    left: 20,
    bottom: 92,
    right: 20,
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    textAlign: 'center',
  },
  passTarget: {
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  passTargetText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
  },
  metasCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
  },
  moveCol: {
    gap: 2,
    zIndex: 10,
    elevation: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImage: { width: 30, height: 30 },
  metasCardName: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
  iconButton: { padding: 8, zIndex: 10, elevation: 10 },
  deleteWarning: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 14,
  },
  button3d: {
    borderBottomWidth: 4,
  },
  metasFab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButton: {
    position: 'absolute',
    left: 20,
    bottom: 24,
    right: 84,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  generateButtonText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 15,
  },
  weekLockBanner: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  weekLockText: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
  generatingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 32,
  },
  generatingLottie: {
    width: 160,
    height: 160,
  },
  generatingText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 17,
    textAlign: 'center',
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
  optionText: { fontSize: 20 },
  optionIcon: {
    width: '75%',
    height: '75%',
  },
  colorRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  modalActions: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  dangerZone: {
    marginTop: 18,
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: 14,
    gap: 6,
  },
  dangerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dangerTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
  },
  dangerHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  dangerButton: {
    borderRadius: 12,
    borderWidth: 2,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  dangerButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  buttonPrimaryText: { fontFamily: 'Inter-Bold', fontSize: 16 },
  buttonSecondaryText: { fontFamily: 'Inter-Bold', fontSize: 16 },
  replayButton: {
    marginHorizontal: 20,
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  replayText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
  },
});
