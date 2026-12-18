import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Settings, Flame, Zap, Star } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { levelFromXp, levelProgressFromXp, XP_PER_LEVEL } from '@/lib/types';

export function AppHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { data, streak, streakGuaranteed, theme } = useHabitData();
  const level = levelFromXp(data.xp);
  const xpInLevel = levelProgressFromXp(data.xp);

  return (
    <View style={[styles.header, { backgroundColor: theme.primary }]}>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Flame
            size={22}
            color={streak > 0 && streakGuaranteed ? theme.orange : theme.track}
            fill={streak > 0 && streakGuaranteed ? theme.yellow : 'transparent'}
          />
          <Text style={[styles.statText, { color: streak > 0 && streakGuaranteed ? theme.yellow : theme.track }]}>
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
