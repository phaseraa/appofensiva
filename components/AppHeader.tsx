import { useEffect, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Settings, Flame, Zap, Star, CircleDollarSign } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { levelFromXp, levelProgressFromXp, XP_PER_LEVEL } from '@/lib/types';

const FIRE_LIT = '#FF4B4B';
const FIRE_OUT = '#9CA3AF';

export function AppHeader({ onOpenSettings, topSlot }: { onOpenSettings: () => void; topSlot?: ReactNode }) {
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

  // Fallback em rgba quando o blur não está disponível (ex.: web).
  const glass = Platform.OS === 'web'
    ? { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' }
    : null;

  return (
    <View
      style={[
        styles.header,
        { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
        {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isDark ? 0.35 : 0.12,
          shadowRadius: 12,
          elevation: 6,
        },
      ]}
    >
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, styles.glassFill, glass, { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }]} />
      ) : (
        <BlurView
          intensity={isDark ? 40 : 55}
          tint={isDark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, styles.glassFill, { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }]}
        />
      )}
      <View style={[styles.topRow, glass && { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignSelf: 'flex-end' }]}>
        <Pressable onPress={onOpenSettings} hitSlop={8} style={styles.gearButton}>
          <Settings size={26} color={theme.text} />
        </Pressable>
      </View>
      {topSlot}
      <View style={styles.statsRow}>
        <View style={[styles.statPill, glass ?? { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
          <Animated.View style={lit && fireStyle}>
            <Flame
              size={20}
              color={lit ? FIRE_LIT : FIRE_OUT}
              fill={lit ? theme.yellow : 'transparent'}
            />
          </Animated.View>
          <Text
            style={[
              styles.statText,
              { color: theme.onPrimary },
              lit && { color: '#FF9600' },
            ]}
          >
            {streak}
          </Text>
        </View>
        <View style={[styles.statPill, glass ?? { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
          <Zap size={20} color={theme.yellow} fill={theme.yellow} />
          <Text style={[styles.statText, { color: theme.onPrimary }]}>{data.xp}</Text>
        </View>
        <View style={[styles.statPill, glass ?? { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
          <CircleDollarSign size={20} color={theme.yellow} fill={theme.yellow} />
          <Text style={[styles.statText, { color: theme.onPrimary }]}>{data.cloveCoins}</Text>
        </View>
        <View style={[styles.statPill, glass ?? { backgroundColor: 'rgba(255,255,255,0.22)' }]}>
          <Star size={20} color={theme.yellow} fill={theme.yellow} />
          <Text style={[styles.statText, { color: theme.onPrimary }]}>{level}</Text>
        </View>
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
    paddingBottom: 14,
    zIndex: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  glassFill: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  topSlot: {
    marginTop: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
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
    fontSize: 15,
  },
  gearButton: {
    padding: 4,
  },
  levelTrack: {
    height: 10,
    borderRadius: 5,
    marginTop: 12,
    backgroundColor: 'rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    borderRadius: 5,
  },
});
