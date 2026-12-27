import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { MOOD_LABELS } from '@/lib/clove';

interface CloveMoodBadgeProps {
  onPress: () => void;
}

// Pill compacta exibida dentro do cabeçalho, acima das pills de status.
export function CloveMoodBadge({ onPress }: CloveMoodBadgeProps) {
  const { cloveMood, moodStats } = useHabitData();

  const moodColor =
    cloveMood === 'animated'
      ? '#FF9600'
      : cloveMood === 'neutral'
        ? '#1CB0F6'
        : '#FF4B4B';

  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
    >
      <View style={[styles.dot, { backgroundColor: moodColor }]} />
      <Text style={styles.text}>
        Humor da Clove · <Text style={{ color: moodColor }}>{moodStats.animatedStreak}d</Text>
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
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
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
    fontFamily: 'Inter-Bold',
    fontSize: 12,
    color: '#FFFFFF',
  },
});
