import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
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
import * as Haptics from 'expo-haptics';
import type { ThemeColors } from '@/lib/theme';
import { ChestNode } from './ChestNode';

interface PathItem {
  type: 'habit';
  habit: { id: string; name: string; icon: string; color: string };
  done: boolean;
}

interface ChestItem {
  type: 'chest';
  chestKey: string;
}

export type PathEntry = PathItem | ChestItem;

interface HabitPathProps {
  entries: PathEntry[];
  theme: ThemeColors;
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
  let sinceChest = 0;
  let chestIndex = 0;
  for (const habit of habits) {
    entries.push({ type: 'habit', habit, done: completedIds.includes(habit.id) });
    sinceChest += 1;
    // Baú a cada 3 metas (e um extra no fim do caminho quando o dia fecha).
    if (sinceChest === 3 && chestIndex < 2) {
      entries.push({ type: 'chest', chestKey: `bloco-${chestIndex}` });
      chestIndex += 1;
      sinceChest = 0;
    }
  }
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
  isChestOpen,
  openChest,
  requestComplete,
}: HabitPathProps) {
  const listRef = useRef<ScrollViewInstance | null>(null);
  const [showDownHint, setShowDownHint] = useState(false);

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
        scrollEventThrottle={32}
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
                    onOpen={() => openChest(entry.chestKey)}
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
                  done={entry.done}
                  sway={sway}
                  theme={theme}
                  onPress={() => !entry.done && requestComplete(entry.habit.id)}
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

// Conector pontilhado em zigue-zague ligando o nó anterior ao próximo.
function PathConnector({
  prevSway,
  nextSway,
  theme,
}: {
  prevSway: number;
  nextSway: number;
  theme: ThemeColors;
}) {
  const center = TRAIL_WIDTH / 2;
  const prevX = center + prevSway;
  const nextX = center + nextSway;
  const lineColor = theme.border;
  const midY = CONNECTOR_HEIGHT / 2;

  return (
    <View style={[styles.connector, { width: TRAIL_WIDTH, height: CONNECTOR_HEIGHT }]}>
      <View
        style={[
          styles.vLine,
          { left: prevX - 1.5, top: 0, height: midY, borderLeftColor: lineColor },
        ]}
      />
      <View
        style={[
          styles.hLine,
          {
            top: midY - 1.5,
            left: Math.min(prevX, nextX) - 1.5,
            width: Math.abs(nextX - prevX) + 3,
            borderTopColor: lineColor,
          },
        ]}
      />
      <View
        style={[
          styles.vLine,
          {
            left: nextX - 1.5,
            top: midY,
            height: CONNECTOR_HEIGHT - midY,
            borderLeftColor: lineColor,
          },
        ]}
      />
    </View>
  );
}

const ScrollHint = memo(function ScrollHint({ theme, onPress }: { theme: ThemeColors; onPress: () => void }) {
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
});

const PathNode = memo(function PathNode({
  name,
  icon,
  done,
  sway,
  theme,
  onPress,
}: {
  name: string;
  icon: string;
  done: boolean;
  sway: number;
  theme: ThemeColors;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const press = useSharedValue(0);

  useEffect(() => {
    if (done) {
      scale.value = withSequence(withSpring(1.18), withDelay(80, withSpring(1)));
      if (Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }
  }, [done, scale]);

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: press.value * -5 }, { translateY: press.value * 6 }],
  }));

  const face = done ? theme.yellow : '#A8F2E7';
  const edge = done ? '#C98A00' : '#69C9BB';

  return (
    <View style={{ transform: [{ translateX: sway }] }}>
      <Pressable
        onPress={() => !done && onPress()}
        disabled={done}
        onPressIn={() => {
          press.value = withSpring(1);
        }}
        onPressOut={() => {
          press.value = withSpring(0);
        }}
      >
        <Animated.View style={[styles.nodeColumn, popStyle]}>
          <Animated.View style={[styles.capStack, pressStyle]}>
            <View style={[styles.capBack, { backgroundColor: edge, borderColor: edge }]} />
            <View style={[styles.cap, { backgroundColor: face, borderColor: edge }]}>
              {done ? (
                <Check size={38} color="#FFFFFF" strokeWidth={3.5} />
              ) : (
                <Text style={[styles.nodeIcon, { color: '#133833' }]}>{icon}</Text>
              )}
              <View pointerEvents="none" style={styles.capSheen} />
            </View>
          </Animated.View>
          <View
            style={[
              styles.pill,
              { backgroundColor: theme.card, borderColor: theme.border },
              done && { backgroundColor: theme.yellow, borderColor: '#E5A400' },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: theme.text },
                done && { color: '#7A5C00' },
              ]}
              numberOfLines={2}
            >
              {name}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
});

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
    paddingBottom: 32,
    paddingTop: 190,
  },
  connector: {
    alignSelf: 'center',
  },
  vLine: {
    position: 'absolute',
    width: 3,
    borderLeftWidth: 3,
    borderStyle: 'dashed',
  },
  hLine: {
    position: 'absolute',
    height: 3,
    borderTopWidth: 3,
    borderStyle: 'dashed',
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
  capStack: {
    width: NODE + 5,
    height: NODE + 6,
  },
  capBack: {
    position: 'absolute',
    left: 0,
    top: 6,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 3,
  },
  cap: {
    position: 'absolute',
    left: 5,
    top: 0,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  capSheen: {
    position: 'absolute',
    left: 4,
    top: 4,
    right: 4,
    bottom: 4,
    borderRadius: NODE / 2 - 4,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  nodeIcon: {
    fontSize: 34,
  },
  pill: {
    marginTop: 10,
    minHeight: 34,
    maxWidth: 150,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    lineHeight: 17,
    textAlign: 'center',
  },
});
