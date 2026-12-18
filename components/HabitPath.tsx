import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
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

export function HabitPath({
  entries,
  theme,
  isChestOpen,
  openChest,
  requestComplete,
}: HabitPathProps) {
  return (
    <View style={styles.wrap}>
      {entries.map((entry, index) => {
        // Curva sinuosa: desloca alternando esquerda/direita descendo a trilha.
        const sway = index % 2 === 0 ? -46 : 46;

        if (entry.type === 'chest') {
          const opened = isChestOpen(entry.chestKey);
          // Baú só pode ser aberto quando o bloco anterior ao dele está completo.
          const habitsBefore = entries
            .slice(0, index)
            .filter((e): e is PathItem => e.type === 'habit');
          const blockDone = habitsBefore.every((h) => h.done);
          return (
            <View key={`chest-${entry.chestKey}`} style={styles.row}>
              <ChestNode
                sway={sway}
                opened={opened}
                canOpen={blockDone && !opened}
                theme={theme}
                onOpen={() => openChest(entry.chestKey)}
              />
            </View>
          );
        }

        return (
          <View key={entry.habit.id} style={styles.row}>
            <PathNode
              name={entry.habit.name}
              icon={entry.habit.icon}
              done={entry.done}
              sway={sway}
              theme={theme}
              onPress={() => !entry.done && requestComplete(entry.habit.id)}
            />
          </View>
        );
      })}
    </View>
  );
}

function PathNode({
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
    transform: [{ translateY: press.value * 5 }],
  }));

  const face = done ? theme.yellow : theme.blue;
  const faceDark = done ? '#E5A400' : theme.primaryDark;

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
          <Animated.View style={[styles.capShadow, { backgroundColor: faceDark }, pressStyle]}>
            <View style={[styles.cap, { backgroundColor: face }]}>
              {done ? (
                <Check size={38} color="#FFFFFF" strokeWidth={3.5} />
              ) : (
                <Text style={styles.nodeIcon}>{icon}</Text>
              )}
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
}

const NODE = 84;

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 20,
    paddingBottom: 32,
  },
  row: {
    alignItems: 'center',
  },
  nodeColumn: {
    alignItems: 'center',
    width: 170,
  },
  capShadow: {
    width: NODE,
    height: NODE + 6,
    borderRadius: NODE / 2 + 2,
    alignItems: 'center',
  },
  cap: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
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
