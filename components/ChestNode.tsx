import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { Zap } from 'lucide-react-native';
import type { ThemeColors } from '@/lib/theme';
import { XP_PER_CHEST } from '@/lib/types';

interface ChestNodeProps {
  offset: number;
  opened: boolean;
  canOpen: boolean;
  theme: ThemeColors;
  onOpen: () => void;
}

export function ChestNode({ offset, opened, canOpen, theme, onOpen }: ChestNodeProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (opened) {
      scale.value = withSequence(withSpring(1.3), withDelay(60, withSpring(1)));
    }
  }, [opened, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable onPress={() => canOpen && onOpen()} disabled={!canOpen}>
      <Animated.View
        style={[
          styles.chest,
          {
            backgroundColor: opened ? theme.yellow : theme.blueSoft,
            borderColor: opened ? theme.orange : theme.border,
            transform: [{ translateY: offset * 26 }],
            opacity: canOpen || opened ? 1 : 0.7,
          },
          style,
        ]}
      >
        <Text style={styles.chestEmoji}>{opened ? '🎉' : '🎁'}</Text>
        <Text style={[styles.chestLabel, { color: theme.text }]}>
          {opened ? `+${XP_PER_CHEST} XP coletados` : 'Baú de XP bônus'}
        </Text>
        {opened ? (
          <Zap size={20} color={theme.orange} fill={theme.orange} />
        ) : (
          <Text style={[styles.chestAction, { color: canOpen ? theme.primary : theme.textMuted }]}>
            {canOpen ? 'Abrir' : 'Bloqueado'}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 22,
    borderWidth: 2,
    width: '100%',
  },
  chestEmoji: {
    fontSize: 26,
  },
  chestLabel: {
    flex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: 14,
  },
  chestAction: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 13,
  },
});
