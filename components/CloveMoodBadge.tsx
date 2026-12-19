import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { MOOD_LABELS } from '@/lib/clove';

interface CloveMoodBadgeProps {
  onPress: () => void;
}

export function CloveMoodBadge({ onPress }: CloveMoodBadgeProps) {
  const { cloveMood, moodStats, theme } = useHabitData();

  const moodColor =
    cloveMood === 'animated'
      ? theme.orange
      : cloveMood === 'neutral'
        ? theme.blue
        : theme.red;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
    >
      <View style={[styles.dot, { backgroundColor: moodColor }]} />
      <Text style={[styles.text, { color: theme.textMuted }]}>
        Humor da Clove: <Text style={{ color: moodColor, fontFamily: 'Inter-Bold' }}>{MOOD_LABELS[cloveMood]}</Text>
        {' · '}
        {moodStats.animatedStreak}d
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
  },
});
