import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Settings, Flame, Zap, Star } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { levelFromXp, levelProgressFromXp, XP_PER_LEVEL } from '@/lib/types';

const FIRE_LIT = '#FF4B4B';
const FIRE_OUT = '#9CA3AF';

export function AppHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { data, streak, dayComplete, theme, isDark } = useHabitData();
  const level = levelFromXp(data.xp);
  const xpInLevel = levelProgressFromXp(data.xp);
  const lit = dayComplete;

  // Pulso rápido apenas no momento em que o fogo acende.
  const scale = useSharedValue(1);
  useEffect(() => {
    if (lit) {
      scale.value = withSequence(
        withSpring(1.35, { damping: 9 }),
        withRepeat(withSequence(withSpring(1.12), withSpring(1)), 3, false),
        withSpring(1)
      );
    } else {
      scale.value = withSpring(1);
    }
  }, [lit, scale]);

  const fireStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: theme.primary },
        {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.35 : 0.08,
          shadowRadius: 8,
          elevation: 6,
        },
      ]}
    >
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Animated.View style={lit && fireStyle}>
            <Flame
              size={22}
              color={lit ? FIRE_LIT : FIRE_OUT}
              fill={lit ? theme.yellow : 'transparent'}
              style={lit && styles.fireGlow}
            />
          </Animated.View>
          <Text
            style={[
              styles.statText,
              { color: lit ? '#FF9600' : FIRE_OUT },
            ]}
          >
            {streak}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Zap size={22} color={theme.yellow} fill={theme.yellow} />
          <Text style={[styles.statText, { color: theme.yellow }]}>{data.xp}</Text>
        </View>
        <View style={styles.statBox}>
          <Star size={22} color={theme.text} fill={theme.text} />
          <Text style={[styles.statText, { color: theme.text }]}>{level}</Text>
        </View>
        <Pressable onPress={onOpenSettings} hitSlop={8} style={styles.gearButton}>
          <Settings size={26} color={theme.text} />
        </Pressable>
      </View>
      <View style={styles.levelTrack}>
        <View
          style={[
            styles.levelFill,
            { backgroundColor: theme.yellow, width: `${(xpInLevel / XP_PER_LEVEL) * 100}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 52,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.12)',
    zIndex: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  fireGlow: {
    shadowColor: FIRE_LIT,
    shadowOpacity: 0.7,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  statText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 17,
  },
  gearButton: {
    marginLeft: 'auto',
    padding: 4,
  },
  levelTrack: {
    height: 10,
    borderRadius: 5,
    marginTop: 10,
    backgroundColor: 'rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    borderRadius: 5,
  },
});
