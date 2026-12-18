import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { Check, Lock } from 'lucide-react-native';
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
  // Índice do primeiro nó de meta ainda não concluído; anteriores estão liberados.
  const firstUndone = entries.findIndex(
    (e) => e.type === 'habit' && !e.done
  );

  return (
    <View style={styles.wrap}>
      {entries.map((entry, index) => {
        const offset = index % 2 === 0 ? -1 : 1;
        const unlocked = firstUndone === -1 || index <= firstUndone;

        if (entry.type === 'chest') {
          const opened = isChestOpen(entry.chestKey);
          // Baú só pode ser aberto quando o bloco anterior ao dele está completo.
          const habitsBefore = entries
            .slice(0, index)
            .filter((e): e is PathItem => e.type === 'habit');
          const blockDone = habitsBefore.every((h) => h.done);
          return (
            <View key={`chest-${entry.chestKey}`} style={[styles.row, { zIndex: 10 }]}>
              <ChestNode
                offset={offset}
                opened={opened || (blockDone && index < firstUndone)}
                canOpen={blockDone && !opened && (firstUndone === -1 || index < firstUndone)}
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
              color={entry.habit.color}
              done={entry.done}
              unlocked={unlocked}
              offset={offset}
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
  color,
  done,
  unlocked,
  offset,
  theme,
  onPress,
}: {
  name: string;
  icon: string;
  color: string;
  done: boolean;
  unlocked: boolean;
  offset: number;
  theme: ThemeColors;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (done) {
      scale.value = withSequence(withSpring(1.18), withDelay(80, withSpring(1)));
      if (Haptics.impactAsync) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }
  }, [done, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const translateY = offset * 26;

  return (
    <Pressable onPress={() => unlocked && onPress()} disabled={!unlocked}>
      <Animated.View
        style={[
          styles.node,
          {
            borderColor: done ? color : theme.border,
            backgroundColor: done ? color : theme.card,
            transform: [{ translateY }],
            opacity: unlocked ? 1 : 0.75,
          },
          style,
        ]}
      >
        <View style={[styles.nodeIcon, { backgroundColor: done ? 'rgba(255,255,255,0.2)' : `${color}22` }]}>
          <Text style={styles.nodeIconText}>{unlocked ? icon : '🔒'}</Text>
        </View>
        <Text
          style={[
            styles.nodeName,
            { color: done ? theme.onPrimary : theme.text },
            !unlocked && { color: theme.textMuted },
          ]}
          numberOfLines={2}
        >
          {name}
        </Text>
        <View
          style={[
            styles.check,
            { borderColor: done ? theme.onPrimary : theme.border },
            done && { backgroundColor: theme.onPrimary },
          ]}
        >
          {done ? (
            <Check size={16} color={color} strokeWidth={3.5} />
          ) : !unlocked ? (
            <Lock size={14} color={theme.textMuted} />
          ) : null}
        </View>
      </Animated.View>
      <View style={styles.connectorWrap}>
        <View style={[styles.connector, { backgroundColor: theme.border }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 4,
  },
  row: {
    alignItems: 'center',
    width: '86%',
  },
  node: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 24,
    borderWidth: 2,
    width: '100%',
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  nodeIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeIconText: {
    fontSize: 24,
  },
  nodeName: {
    flex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: 16,
    lineHeight: 22,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectorWrap: {
    height: 18,
    justifyContent: 'center',
  },
  connector: {
    width: 5,
    height: 18,
    borderRadius: 3,
  },
});
