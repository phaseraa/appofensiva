import { useEffect, useRef, useState } from 'react';
import {
  Animated as RNAnimated,
  Easing as RNEasing,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { Check, ChevronDown } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { playTabSound } from '@/utils/playTabSound';
import { buttonSources, colorNameFor, iconSource, ALL_BUTTON_SOURCES, ALL_ICON_SOURCES } from '@/lib/habitAssets';
import type { ThemeColors } from '@/lib/theme';
import { ChestNode } from './ChestNode';

// Pré-carrega todas as cores/estados e ícones para não piscar no primeiro toque.
for (const src of ALL_BUTTON_SOURCES) Image.resolveAssetSource(src);
for (const src of ALL_ICON_SOURCES) Image.resolveAssetSource(src);

// Pré-carrega todas as cores/estados e ícones para não piscar no primeiro toque.
for (const src of ALL_BUTTON_SOURCES) Image.resolveAssetSource(src);
for (const src of ALL_ICON_SOURCES) Image.resolveAssetSource(src);

interface PathItem {
  type: 'habit';
  habit: { id: string; name: string; icon: string; color: string };
  done: boolean;
}

// Estados especiais da trilha antiga ainda existem no ChestNode; o nó de tarefa
// usa exclusivamente os PNGs de botões coloridos.



interface ChestItem {
  type: 'chest';
  chestKey: string;
}

export type PathEntry = PathItem | ChestItem;

interface HabitPathProps {
  entries: PathEntry[];
  theme: ThemeColors;
  isDark: boolean;
  isChestOpen: (key: string) => boolean;
  openChest: (key: string) => void;
  requestComplete: (id: string) => void;
}

export function buildPathEntries(
  habits: { id: string; name: string; icon: string; color: string }[],
  completedIds: string[],
  dayComplete: boolean
): PathEntry[] {
  const entries: PathEntry[] = [];
  for (const habit of habits) {
    entries.push({ type: 'habit', habit, done: completedIds.includes(habit.id) });
  }
  // Presente diário único: fica no fim da trilha e só existe quando o dia
  // fecha (100% das metas concluídas).
  if (dayComplete) {
    entries.push({ type: 'chest', chestKey: 'final' });
  }
  return entries;
}

// Curva sinuosa: desloca alternando esquerda/direita descendo a trilha.
const swayFor = (index: number) => (index % 2 === 0 ? -46 : 46);

// Largura total da faixa da trilha: nó (170) + deslocamento máximo dos dois lados.
const TRAIL_WIDTH = 170 + 46 * 2;
const CONNECTOR_HEIGHT = 44;

export function HabitPath({
  entries,
  theme,
  isDark,
  isChestOpen,
  openChest,
  requestComplete,
}: HabitPathProps) {
  const listRef = useRef<ScrollViewInstance | null>(null);
  const [showDownHint, setShowDownHint] = useState(false);
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTooltipTimer = () => {
    if (tooltipTimer.current !== null) {
      clearTimeout(tooltipTimer.current);
      tooltipTimer.current = null;
    }
  };

  const showTooltip = (id: string) => {
    clearTooltipTimer();
    setActiveTooltipId(id);
    tooltipTimer.current = setTimeout(() => {
      tooltipTimer.current = null;
      setActiveTooltipId(null);
    }, 1200);
  };

  useEffect(() => clearTooltipTimer, []);

  // Balão some imediatamente quando a tarefa tocada é concluída.
  useEffect(() => {
    if (!activeTooltipId) return;
    const entry = entries.find((e) => e.type === 'habit' && e.habit.id === activeTooltipId);
    if (entry && entry.type === 'habit' && entry.done) {
      clearTooltipTimer();
      setActiveTooltipId(null);
    }
  }, [entries, activeTooltipId]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentSize, contentOffset, layoutMeasurement } = e.nativeEvent;
    const maxOffset = contentSize.height - layoutMeasurement.height;
    setShowDownHint(maxOffset > 8 && contentOffset.y < maxOffset - 8);
  };

  return (
    <View style={styles.wrap}>
      <ScrollView
        ref={listRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
      >
        {entries.map((entry, index) => {
          const sway = swayFor(index);
          const connector =
            index > 0 ? (
              <PathConnector
                prevSway={swayFor(index - 1)}
                nextSway={sway}
                theme={theme}
                isDark={isDark}
              />
            ) : null;

          if (entry.type === 'chest') {
            const opened = isChestOpen(entry.chestKey);
            // Baú só pode ser aberto quando o bloco anterior ao dele está completo.
            const habitsBefore = entries
              .slice(0, index)
              .filter((e): e is PathItem => e.type === 'habit');
            const blockDone = habitsBefore.every((h) => h.done);
            return (
              <View key={`chest-${entry.chestKey}`}>
                {connector}
                <View style={styles.row}>
                  <ChestNode
                    sway={sway}
                    opened={opened}
                    canOpen={blockDone && !opened}
                    theme={theme}
                    tooltipVisible={activeTooltipId === `chest-${entry.chestKey}`}
                    onPress={
                      blockDone && !opened
                        ? () => {
                            showTooltip(`chest-${entry.chestKey}`);
                            playTabSound();
                            openChest(entry.chestKey);
                          }
                        : undefined
                    }
                  />
                </View>
              </View>
            );
          }

          return (
            <View key={entry.habit.id}>
              {connector}
              <View style={styles.row}>
                <PathNode
                  name={entry.habit.name}
                  icon={entry.habit.icon}
                  color={entry.habit.color}
                  done={entry.done}
                  sway={sway}
                  tooltipVisible={activeTooltipId === entry.habit.id}
                  onPress={() => {
                    if (entry.done) return;
                    showTooltip(entry.habit.id);
                    playTabSound();
                    requestComplete(entry.habit.id);
                  }}
                />
              </View>
            </View>
          );
        })}
      </ScrollView>

      {showDownHint && (
        <ScrollHint theme={theme} onPress={() => listRef.current?.scrollToEnd({ animated: true })} />
      )}
    </View>
  );
}

// Conector curvo em S ligando o centro do nó anterior ao centro do próximo.
function PathConnector({
  prevSway,
  nextSway,
  theme,
  isDark,
}: {
  prevSway: number;
  nextSway: number;
  theme: ThemeColors;
  isDark: boolean;
}) {
  const center = TRAIL_WIDTH / 2;
  const prevX = center + prevSway;
  const nextX = center + nextSway;
  const midY = CONNECTOR_HEIGHT / 2;

  // Curva S suave: sai vertical do nó anterior e entra vertical no próximo
  // (pontos de controle no meio da altura, ancorados em cada X).
  const d = `M ${prevX} 0 C ${prevX} ${midY}, ${nextX} ${midY}, ${nextX} ${CONNECTOR_HEIGHT}`;

  return (
    <View style={[styles.connector, { width: TRAIL_WIDTH, height: CONNECTOR_HEIGHT }]}>
      <Svg width={TRAIL_WIDTH} height={CONNECTOR_HEIGHT}>
        <Path
          d={d}
          stroke={isDark ? 'rgba(255, 255, 255, 0.40)' : theme.track}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="1 9"
          fill="none"
        />
      </Svg>
    </View>
  );
}

function ScrollHint({ theme, onPress }: { theme: ThemeColors; onPress: () => void }) {
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.value = withRepeat(
      withSequence(withSpring(-6, { damping: 12 }), withSpring(0, { damping: 12 })),
      -1,
      false
    );
  }, [offset]);

  const hintStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown}
      exiting={FadeOutDown}
      style={[styles.scrollHint, hintStyle]}
    >
      <Pressable
        onPress={onPress}
        style={[styles.scrollHintButton, { backgroundColor: theme.primary }]}
      >
        <ChevronDown size={22} color={theme.onPrimary} strokeWidth={3} />
      </Pressable>
    </Animated.View>
  );
}

function PathNode({
  name,
  icon,
  color,
  done,
  sway,
  tooltipVisible,
  onPress,
}: {
  name: string;
  icon: string;
  color: string;
  done: boolean;
  sway: number;
  tooltipVisible: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);

  // Balão temporário (Liquid Glass) com o nome da tarefa.
  const tooltipOpacity = useRef(new RNAnimated.Value(0)).current;
  const tooltipScale = useRef(new RNAnimated.Value(0.9)).current;
  const tooltipY = useRef(new RNAnimated.Value(4)).current;

  useEffect(() => {
    if (tooltipVisible) {
      RNAnimated.parallel([
        RNAnimated.timing(tooltipOpacity, {
          toValue: 1,
          duration: 140,
          useNativeDriver: true,
        }),
        RNAnimated.parallel([
          RNAnimated.spring(tooltipScale, { toValue: 1, friction: 5, useNativeDriver: true }),
          RNAnimated.spring(tooltipY, { toValue: 0, friction: 5, useNativeDriver: true }),
        ]),
      ]).start();
    } else {
      RNAnimated.timing(tooltipOpacity, { toValue: 0, duration: 120, useNativeDriver: true }).start();
    }
  }, [tooltipVisible, tooltipOpacity, tooltipScale, tooltipY]);

  // Press via RN Animated (useNativeDriver): afunda no toque, rebote na solta.
  const pressScale = useRef(new RNAnimated.Value(1)).current;
  const pressY = useRef(new RNAnimated.Value(0)).current;
  // Onda circular (ripple) disparada ao concluir.
  const ripple = useRef(new RNAnimated.Value(0)).current;
  // Check entra com bounce (0 → 1.2 → 1).
  const checkScale = useRef(new RNAnimated.Value(done ? 1 : 0)).current;

  useEffect(() => {
    if (done) {
      scale.value = withSequence(withSpring(1.18), withDelay(80, withSpring(1)));
      if (Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
      ripple.setValue(0);
      RNAnimated.timing(ripple, {
        toValue: 1,
        duration: 550,
        easing: RNEasing.out(RNEasing.quad),
        useNativeDriver: true,
      }).start();
      checkScale.setValue(0);
      RNAnimated.sequence([
        RNAnimated.timing(checkScale, {
          toValue: 1.2,
          duration: 160,
          easing: RNEasing.out(RNEasing.quad),
          useNativeDriver: true,
        }),
        RNAnimated.spring(checkScale, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  }, [done, scale, ripple, checkScale]);

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const rippleStyle = {
    transform: [{ scale: ripple.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
    opacity: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
  };

  const checkStyle = {
    transform: [{ scale: checkScale }],
  };


  // Variante do PNG: a cor vem da meta; concluída mantém a cor e ganha ✓.
  const colorName = colorNameFor(color);

  const handlePressIn = () => {
    setPressed(true);
    RNAnimated.parallel([
      RNAnimated.spring(pressScale, {
        toValue: 0.94,
        speed: 40,
        bounciness: 6,
        useNativeDriver: true,
      }),
      RNAnimated.spring(pressY, {
        toValue: 3,
        speed: 40,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    RNAnimated.parallel([
      RNAnimated.spring(pressScale, { toValue: 1, friction: 4, useNativeDriver: true }),
      RNAnimated.spring(pressY, { toValue: 0, friction: 4, useNativeDriver: true }),
    ]).start();
  };

  return (
    <View style={{ transform: [{ translateX: sway }] }}>
      <Pressable
        onPress={() => !done && onPress()}
        disabled={done}
        onPressIn={done ? undefined : handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View style={[styles.nodeColumn, popStyle]}>
          <RNAnimated.View
            style={[styles.button, { transform: [{ scale: pressScale }, { translateY: pressY }] }]}
          >
            {/* Ambas as faces pré-montadas com troca de opacidade: sem piscar. */}
            <Image
              source={buttonSources(colorName).normal}
              style={[styles.buttonImage, styles.faceBase]}
              resizeMode="contain"
            />
            <Image
              source={buttonSources(colorName).pressed}
              style={[styles.buttonImage, styles.faceOverlay, { opacity: pressed ? 1 : 0 }]}
              resizeMode="contain"
            />
            {done && (
              <RNAnimated.View pointerEvents="none" style={[styles.ripple, rippleStyle]} />
            )}
            <View pointerEvents="none" style={styles.buttonOverlay}>
              <Image
                source={iconSource(icon)}
                style={pressed ? styles.nodeIconPressed : styles.nodeIcon}
                resizeMode="contain"
              />
            </View>
            {done && (
              <RNAnimated.View pointerEvents="none" style={checkStyle}>
                <View style={styles.checkBadge}>
                  <Check size={16} color="#FFFFFF" strokeWidth={3.5} />
                </View>
              </RNAnimated.View>
            )}
          </RNAnimated.View>
          <RNAnimated.View
            pointerEvents="none"
            style={[
              styles.tooltip,
              { opacity: tooltipOpacity, transform: [{ scale: tooltipScale }, { translateY: tooltipY }] },
            ]}
          >
            <View style={styles.tooltipCard}>
              <Text style={styles.tooltipText} numberOfLines={2}>
                {name}
              </Text>
            </View>
          </RNAnimated.View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const NODE = 84;

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingBottom: 120,
    paddingTop: 215,
  },
  connector: {
    alignSelf: 'center',
  },
  row: {
    alignItems: 'center',
  },
  scrollHint: {
    position: 'absolute',
    right: 12,
    bottom: 16,
    zIndex: 10,
    elevation: 10,
  },
  scrollHintButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  nodeColumn: {
    alignItems: 'center',
    width: 170,
  },
  button: {
    width: NODE,
    height: NODE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonImage: {
    width: NODE,
    height: NODE,
  },
  faceBase: {
    position: 'absolute',
  },
  faceOverlay: {
    position: 'absolute',
  },
  buttonOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.90)',
  },
  nodeIcon: {
    width: NODE * 0.6,
    height: NODE * 0.6,
    transform: [{ translateY: -NODE * 0.015 }],
  },
  nodeIconPressed: {
    width: NODE * 0.6,
    height: NODE * 0.6,
    transform: [{ translateY: -NODE * 0.015 + NODE * 0.05 }],
  },
  tooltip: {
    position: 'absolute',
    top: -46,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tooltipCard: {
    maxWidth: 150,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.2,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  tooltipText: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    color: '#1F2937',
  },
  checkBadge: {
    position: 'absolute',
    right: -2,
    bottom: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#58CC02',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
