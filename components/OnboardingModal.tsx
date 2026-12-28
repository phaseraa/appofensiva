import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Image } from 'react-native';
import LottieView from 'lottie-react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Check, Flame, Trash2 } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { HABIT_COLORS, HABIT_ICONS, XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';
import { iconSource } from '@/lib/taskMedia';

const SLIDES = [
  { icon: '🔥', title: 'Bem-vindo(a)!', parts: [{ text: 'Aqui você cria ', hot: false }, { text: 'metas diárias', hot: true }, { text: ' e as marca como concluídas para manter sua chama acesa.', hot: false }] },
  { icon: '🔥', title: 'O que é a Ofensiva?', parts: [{ text: 'Complete TODAS as suas metas no dia para não perder sua ofensiva. Dias seguidos de sucesso = ofensiva maior! Perdeu um dia? Você precisa de um bloqueio para proteger a chama.', hot: false }] },
  { icon: '⚡', title: 'Como funciona o XP', parts: [{ text: `Cada tarefa concluída dá `, hot: false }, { text: `+${XP_PER_TASK} XP`, hot: true }, { text: `. Fechou o dia com tudo completo? Ganha `, hot: false }, { text: `+${XP_DAY_BONUS} XP`, hot: true }, { text: ' de bônus! Com XP você compra bloqueios de ofensiva.', hot: false }] },
];

export function OnboardingModal() {
  const { data, loading, theme, addHabit, removeHabit, setOnboarded } = useHabitData();
  const [step, setStep] = useState(0);
  const [icon, setIcon] = useState<(typeof HABIT_ICONS)[number]>(HABIT_ICONS[0]);
  const [color, setColor] = useState<string>(HABIT_COLORS[0]);
  const [name, setName] = useState('');

  const visible = !loading && !data.onboarded;
  const isIntro = step < SLIDES.length;
  const canFinish = data.habits.length > 0;

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addHabit(trimmed, icon, color);
    setName('');
  };

  const slide = SLIDES[step];

  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent>
      <View style={[styles.backdrop, { backgroundColor: theme.background }]}>
        {isIntro ? (
          <Animated.View
            key={`intro-${step}`}
            entering={FadeIn.duration(300)}
            style={styles.introWrap}
          >
            <View style={styles.introCenter}>
              {step === 0 ? (
                <LottieView
                  source={require('@/assets/animations/gatomaca.json')}
                  autoPlay
                  loop
                  style={styles.introLottie}
                />
              ) : (
                <Text style={[styles.introIcon, { color: theme.primary }]}>{slide.icon}</Text>
              )}
              <Text style={[styles.introTitle, { color: theme.text }]}>{slide.title}</Text>
              <Text style={[styles.introBody, { color: theme.textMuted }]}>
                {slide.parts.map((p, i) => (
                  <Text key={i} style={p.hot ? { color: theme.primary, fontFamily: 'Inter-Bold' } : undefined}>
                    {p.text}
                  </Text>
                ))}
              </Text>

              <View style={styles.dots}>
                {SLIDES.map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.dot,
                      { backgroundColor: theme.border },
                      i === step && { backgroundColor: theme.primary, width: 22 },
                    ]}
                  />
                ))}
              </View>
            </View>

            <View style={styles.footerBtns}>
              {step > 0 && (
                <Pressable style={[styles.ghostBtn, { flex: 1 }]} onPress={() => setStep(step - 1)}>
                  <Text style={[styles.ghostText, { color: theme.blue }]}>Voltar</Text>
                </Pressable>
              )}
              <Pressable
                style={[styles.primaryBtn, { backgroundColor: theme.primary, flex: 2 }]}
                onPress={() => setStep(step + 1)}
              >
                <Text style={[styles.primaryText, { color: theme.onPrimary }]}>Continuar</Text>
              </Pressable>
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInUp.duration(300)} style={styles.setupWrap}>
            <View style={styles.setupHeader}>
              <Flame size={24} color={theme.orange} />
              <Text style={[styles.setupTitle, { color: theme.text }]}>Suas metas diárias</Text>
            </View>
            <Text style={[styles.setupHint, { color: theme.textMuted }]}>
              Cadastre suas primeiras metas obrigatórias. Você pode ajustá-las depois na aba Metas.
            </Text>

            <ScrollView style={styles.setupScroll} contentContainerStyle={styles.setupScrollContent} showsVerticalScrollIndicator={false} nestedScrollEnabled>
            <View style={[styles.formCard, { backgroundColor: theme.cardAlt, borderColor: theme.border }]}>
              <Pressable
                style={[styles.iconPicker, { backgroundColor: `${color}22` }]}
                onPress={() => setIcon((HABIT_ICONS[(HABIT_ICONS.indexOf(icon) + 1) % HABIT_ICONS.length]))}
              >
                <Image source={iconSource(icon)} style={styles.iconPickerImage} resizeMode="contain" />
              </Pressable>
              <TextInput
                style={[styles.nameInput, { color: theme.text }]}
                value={name}
                onChangeText={setName}
                placeholder="Escreva aqui"
                placeholderTextColor={theme.textMuted}
                onSubmitEditing={handleAdd}
              />
            </View>
            <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>Ícone</Text>
            <View style={styles.iconRow}>
              {HABIT_ICONS.map((i) => (
                <Pressable
                  key={i}
                  style={[
                    styles.iconOption,
                    { borderColor: theme.border, backgroundColor: theme.cardAlt },
                    icon === i && { borderColor: theme.primary, backgroundColor: theme.primarySoft },
                  ]}
                  onPress={() => setIcon(i)}
                >
                  <Image source={iconSource(i)} style={styles.iconOptionImage} resizeMode="contain" />
                </Pressable>
              ))}
            </View>

            <Text style={[styles.pickerLabel, { color: theme.textMuted }]}>Cor</Text>
            <View style={styles.colorRow}>
              {HABIT_COLORS.map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    color === c && { borderWidth: 3, borderColor: theme.text },
                  ]}
                  onPress={() => setColor(c)}
                />
              ))}
            </View>

            <Pressable
              style={[styles.addButton, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
              onPress={handleAdd}
            >
              <Text style={[styles.addButtonText, { color: theme.primaryDark }]}>
                + Adicionar meta
              </Text>
            </Pressable>

            {data.habits.length > 0 && (
              <Animated.View entering={FadeInDown} style={styles.habitList}>
                {data.habits.map((h) => (
                  <View
                    key={h.id}
                    style={[styles.habitRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                  >
                    <View style={[styles.habitIcon, { backgroundColor: `${h.color}22` }]}>
                      <Image source={iconSource(h.icon)} style={styles.habitIconImage} resizeMode="contain" />
                    </View>
                    <Text style={[styles.habitName, { color: theme.text }]} numberOfLines={1}>
                      {h.name}
                    </Text>
                    <Pressable hitSlop={10} onPress={() => removeHabit(h.id)}>
                      <Trash2 size={18} color={theme.red} />
                    </Pressable>
                  </View>
                ))}
              </Animated.View>
            )}
            </ScrollView>

            <View style={[styles.footerBtns, styles.setupFooter]}>
              {canFinish ? (
                <Pressable
                  style={[styles.primaryBtn, styles.startBtn, { backgroundColor: theme.primary }]}
                  onPress={() => setOnboarded()}
                >
                  <Check size={20} color={theme.onPrimary} strokeWidth={3} />
                  <Text style={[styles.primaryText, { color: theme.onPrimary }]}>Começar!</Text>
                </Pressable>
              ) : (
                <Pressable style={[styles.skipBtn]} onPress={() => setOnboarded()}>
                  <Text style={[styles.ghostText, { color: theme.textMuted }]}>Pular por enquanto</Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  introWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 18,
  },
  introCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    width: '100%',
  },
  introLottie: {
    width: 160,
    height: 160,
  },
  introIcon: {
    fontSize: 72,
  },
  introTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 28,
    textAlign: 'center',
  },
  introBody: {
    fontFamily: 'Inter-Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footerBtns: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginTop: 'auto',
    paddingTop: 24,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 16,
  },
  primaryText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  ghostBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ghostText: {
    fontFamily: 'Inter-Bold',
    fontSize: 16,
  },
  setupWrap: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  setupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  setupTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 24,
  },
  setupHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  setupScroll: {
    flex: 1,
  },
  setupScrollContent: {
    paddingBottom: 8,
  },
  formCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  pickerLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginBottom: 6,
  },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 4,
    marginBottom: 8,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOptionImage: {
    width: '75%',
    height: '75%',
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  iconPicker: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPickerImage: {
    width: 36,
    height: 36,
  },
  nameInput: {
    fontFamily: 'Inter-Regular',
    fontSize: 15,
    flex: 1,
    paddingVertical: 0,
  },
  addButton: {
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: 15,
  },
  habitList: {
    gap: 8,
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderRadius: 14,
    padding: 10,
  },
  habitIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitIconImage: {
    width: 24,
    height: 24,
  },
  habitName: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: 15,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  setupFooter: {
    justifyContent: 'space-between',
  },
  startBtn: {
    paddingHorizontal: 20,
    minWidth: 140,
    flexShrink: 0,
    flex: 1,
    maxWidth: 240,
  },
});
