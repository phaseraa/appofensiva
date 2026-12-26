import { useEffect, useRef, useState } from 'react';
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
import Svg, { Path } from 'react-native-svg';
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
import { Check, ChevronDown, Coins, Flame, Gift, Zap } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import type { ThemeColors } from '@/lib/theme';
import type { WeekPlan, WeekRewardType, DayRecord } from '@/lib/types';
import { addDays } from '@/lib/date';

// ---------- Entradas da trilha semanal ---------------------------------------

export interface DayEntry {
  type: 'day';
  date: string;
  label: string;
  state: 'done' | 'missed' | 'today' | 'locked';
}

export interface HabitEntry {
  type: 'habit';
  habit: { id: string; name: string; icon: string; color: string };
  done: boolean;
}

export interface RewardEntry {
  type: 'reward';
  date: string;
  rewardType: WeekRewardType;
  claimed: boolean;
  claimable: boolean;
}

export type WeekEntry = DayEntry | HabitEntry | RewardEntry;

const WEEKDAY_LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function isDateComplete(history: DayRecord[], habitIds: string[], dateKey: string): boolean {
  const record = history.find((r) => r.date === dateKey);
  return !!record && habitIds.length > 0 && habitIds.every((id) => record.completedHabitIds.includes(id));
}

export function buildWeekEntries(params: {
  plan: WeekPlan;
  habits: { id: string; name: string; icon: string; color: string }[];
  history: DayRecord[];
  today: string;
  dayComplete: boolean;
  isRewardClaimed: (date: string, type: WeekRewardType) => boolean;
}): WeekEntry[] {
  const { plan, habits, history, today, dayComplete, isRewardClaimed } = params;
  const planHabits = plan.habitIds
    .map((id) => habits.find((h) => h.id === id))
    .filter((h): h is { id: string; name: string; icon: string; color: string } => !!h);

  const entries: WeekEntry[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(plan.weekStart, i);
    const dow = new Date(
      Number(date.slice(0, 4)),
      Number(date.slice(5, 7)) - 1,
      Number(date.slice(8, 10))
    ).getDay();
    const isToday = date === today;
    const isPast = date < today;

    let state: DayEntry['state'];
    if (isToday) state = 'today';
    else if (isPast) state = isDateComplete(history, plan.habitIds, date) ? 'done' : 'missed';
    else state = 'locked';

    entries.push({ type: 'day', date, label: WEEKDAY_LETTERS[dow], state });

    if (isToday) {
      // As metas de hoje são os nós jogáveis da trilha.
      for (const habit of planHabits) {
        entries.push({
          type: 'habit',
          habit,
          done: (history.find((r) => r.date === today)?.completedHabitIds ?? []).includes(habit.id),
        });
      }
    }

    const reward = plan.rewards.find((r) => r.dayIndex === dow);
    if (reward) {
      const claimed = isRewardClaimed(date, reward.type);
      entries.push({
        type: 'reward',
        date,
        rewardType: reward.type,
        claimed,
        claimable: isToday && dayComplete && !claimed,
      });
    }
  }
  return entries;
}

// Curva em S: desloca alternando esquerda/direita com conector bezier suave.
const swayFor = (index: number) => (index % 2 === 0 ? -58 : 58);

// Largura total da faixa da trilha: nó (170) + deslocamento máximo dos dois lados.
const TRAIL_WIDTH = 170 + 58 * 2;
const CONNECTOR_HEIGHT = 52;

interface HabitPathProps {
  entries: WeekEntry[];
  theme: ThemeColors;
  onOpenReward: (date: string, type: WeekRewardType) => void;
  requestComplete: (id: string) => void;
}

export function HabitPath({ entries, theme, onOpenReward, requestComplete }: HabitPathProps) {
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
                faded={entry.type === 'day' && entry.state === 'locked'}
              />
            ) : null;

          if (entry.type === 'day') {
            return (
              <View key={`day-${entry.date}`}>
                {connector}
                <View style={styles.row}>
                  <DayNode label={entry.label} state={entry.state} sway={sway} theme={theme} />
                </View>
              </View>
            );
          }

          if (entry.type === 'reward') {
            return (
              <View key={`reward-${entry.date}-${entry.rewardType}`}>
                {connector}
                <View style={styles.row}>
                  <RewardNode
                    rewardType={entry.rewardType}
                    claimed={entry.claimed}
                    claimable={entry.claimable}
                    sway={sway}
                    theme={theme}
                    onClaim={() => onOpenReward(entry.date, entry.rewardType)}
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

// Conector bezier em S ligando o nó anterior ao próximo (estilo Duolingo).
function PathConnector({
  prevSway,
  nextSway,
  theme,
  faded,
}: {
  prevSway: number;
  nextSway: number;
  theme: ThemeColors;
  faded: boolean;
}) {
  const center = TRAIL_WIDTH / 2;
  const prevX = center + prevSway;
  const nextX = center + nextSway;
  const midY = CONNECTOR_HEIGHT / 2;
  const bend = Math.abs(nextX - prevX) * 0.6;
  const c1x = prevX;
  const c1y = midY + (nextX > prevX ? bend : -bend) * 0.5;
  const c2x = nextX;
  const c2y = midY - (nextX > prevX ? bend : -bend) * 0.5;
  const d = `M ${prevX} 4 C ${c1x} ${c1y}, ${c2x} ${c2y}, ${nextX} ${CONNECTOR_HEIGHT - 4}`;

  return (
    <View style={[styles.connector, { width: TRAIL_WIDTH, height: CONNECTOR_HEIGHT }]}>
      <Svg width={TRAIL_WIDTH} height={CONNECTOR_HEIGHT}>
        <Path
          d={d}
          stroke={faded ? theme.track : theme.primary}
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
          opacity={faded ? 0.45 : 0.9}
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

// Nó compacto do dia da semana (progresso fixo da semana).
function DayNode({
  label,
  state,
  sway,
  theme,
}: {
  label: string;
  state: 'done' | 'missed' | 'today' | 'locked';
  sway: number;
  theme: ThemeColors;
}) {
  const bg =
    state === 'done'
      ? theme.primary
      : state === 'today'
        ? theme.yellow
        : state === 'missed'
          ? theme.track
          : theme.cardAlt;
  const fg = state === 'done' || state === 'today' ? '#FFFFFF' : theme.textMuted;

  return (
    <View style={{ transform: [{ translateX: sway }] }}>
      <View
        style={[
          styles.dayNode,
          { backgroundColor: bg, borderColor: state === 'locked' ? theme.border : 'rgba(0,0,0,0.08)' },
          state === 'today' && styles.dayNodeToday,
        ]}
      >
        {state === 'done' ? (
          <Check size={26} color={fg} strokeWidth={3.5} />
        ) : (
          <Text style={[styles.dayNodeText, { color: fg }]}>{label}</Text>
        )}
      </View>
    </View>
  );
}

// Nó de recompensa semanal: baú (XP + coins), poção ou Clove Coins.
function RewardNode({
  rewardType,
  claimed,
  claimable,
  sway,
  theme,
  onClaim,
}: {
  rewardType: WeekRewardType;
  claimed: boolean;
  claimable: boolean;
  sway: number;
  theme: ThemeColors;
  onClaim: () => void;
}) {
  const scale = useSharedValue(1);
  const press = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (claimable) {
      glow.value = withRepeat(
        withSequence(withTiming(1, { duration: 800 }), withTiming(0, { duration: 800 })),
        -1,
        false
      );
    } else {
      glow.value = 0;
    }
  }, [claimable, glow]);

  useEffect(() => {
    if (claimed) {
      scale.value = withSequence(withSpring(1.3), withDelay(60, withSpring(1)));
    }
  }, [claimed, scale]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * glow.value,
    transform: [{ scale: 1 + 0.08 * glow.value }],
  }));
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * 5 }],
  }));

  const label =
    rewardType === 'chest'
      ? claimed
        ? 'Presente coletado'
        : claimable
          ? 'Presente da semana!'
          : 'Presente bloqueado'
      : rewardType === 'potion'
        ? claimed
          ? 'Poção coletada'
          : claimable
            ? 'Poção de XP em Dobro!'
            : 'Poção bloqueada'
        : claimed
          ? 'Coins coletados'
          : claimable
            ? 'Clove Coins!'
            : 'Coins bloqueados';

  return (
    <View style={{ transform: [{ translateX: sway }] }}>
      <Pressable
        onPress={() => claimable && onClaim()}
        disabled={!claimable}
        onPressIn={() => {
          press.value = withSpring(1);
        }}
        onPressOut={() => {
          press.value = withSpring(0);
        }}
      >
        <Animated.View style={[styles.nodeColumn, popStyle]}>
          <View style={styles.glowHost} pointerEvents="none">
            {claimable && (
              <Animated.View
                pointerEvents="none"
                style={[styles.glowRing, { borderColor: theme.yellow }, glowStyle]}
              />
            )}
          </View>
          <Animated.View style={[styles.rewardStack, pressStyle]}>
            <View
              style={[
                styles.rewardCircle,
                {
                  backgroundColor: claimed ? theme.cardAlt : theme.yellow,
                  borderColor: claimed ? theme.border : '#E5A400',
                  opacity: claimable || claimed ? 1 : 0.55,
                },
              ]}
            >
              {rewardType === 'chest' && <Gift size={30} color="#7A5C00" />}
              {rewardType === 'potion' && <Zap size={30} color="#7A5C00" fill="#7A5C00" />}
              {rewardType === 'coins' && <Coins size={30} color="#7A5C00" />}
              {claimed && (
                <View style={styles.claimedBadge}>
                  <Check size={14} color="#FFFFFF" strokeWidth={3.5} />
                </View>
              )}
            </View>
          </Animated.View>
          <View
            style={[
              styles.pill,
              { backgroundColor: theme.card, borderColor: theme.border },
              claimable && { backgroundColor: theme.yellow, borderColor: '#E5A400' },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: theme.text },
                claimable && { color: '#7A5C00' },
                claimed && { color: theme.textMuted },
              ]}
              numberOfLines={2}
            >
              {label}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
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
    transform: [{ translateX: press.value * -5 }, { translateY: press.value * 6 }],
  }));

  const face = done ? '#FFC800' : '#A8F2E7';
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
              done && { backgroundColor: '#FFC800', borderColor: '#E5A400' },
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

// Selo do fim da semana (chama da ofensiva semanal).
export function WeekFinale({ theme }: { theme: ThemeColors }) {
  return (
    <View style={[styles.finale, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Flame size={26} color="#FF4B4B" fill="#FFC800" />
      <Text style={[styles.finaleText, { color: theme.textMuted }]}>Fim da semana</Text>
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
    paddingBottom: 32,
    paddingTop: 190,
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
  dayNode: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  dayNodeToday: {
    shadowColor: '#FFC800',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  dayNodeText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 24,
  },
  rewardStack: {
    width: NODE + 5,
    height: NODE + 6,
  },
  rewardCircle: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  claimedBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#58CC02',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  glowHost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: NODE + 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    width: NODE + 18,
    height: NODE + 18,
    borderRadius: (NODE + 18) / 2,
    borderWidth: 3,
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
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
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
  finale: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 2,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  finaleText: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
  },
});
