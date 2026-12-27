import { useEffect } from 'react';
import { Tabs, usePathname } from 'expo-router';
import { Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Cat, Flame } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { useTabTransition } from '@/hooks/useTabTransition';

function TabIcon({
  focused,
  Icon,
  color,
}: {
  focused: boolean;
  Icon: typeof Flame;
  color: unknown;
}) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (focused) {
      pulse.value = withSequence(
        withSpring(1.08, { damping: 14, stiffness: 260 }),
        withSpring(1, { damping: 14, stiffness: 260 })
      );
    } else {
      pulse.value = 1;
    }
  }, [focused, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Animated.View style={pulseStyle}>
      <Icon size={22} color={String(color)} strokeWidth={focused ? 2.5 : 2} />
    </Animated.View>
  );
}

// Cápsula Liquid Glass que desliza até o ícone ativo (renderizada atrás dele).
function GlassIndicator({ activeIndex, barWidth }: { activeIndex: number; barWidth: number }) {
  const position = useSharedValue(activeIndex);

  useEffect(() => {
    position.value = withSpring(activeIndex, { damping: 22, stiffness: 260 });
  }, [activeIndex, position]);

  const capsuleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * (barWidth / TAB_COUNT) }],
  }));

  const glassBody =
    Platform.OS === 'web' ? (
      <View style={styles.capsuleFill} />
    ) : (
      <BlurView intensity={30} tint="light" style={styles.capsuleFill} />
    );

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.capsule, { left: barWidth / (TAB_COUNT * 2) - CAPSULE_WIDTH / 2 }, capsuleStyle]}
    >
      {glassBody}
      <LinearGradient
        pointerEvents="none"
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        colors={['rgba(255,255,255,0.30)', 'rgba(255,255,255,0.00)']}
        style={styles.capsuleSheen}
      />
      <View pointerEvents="none" style={styles.capsuleBorder} />
    </Animated.View>
  );
}

export default function TabsLayout() {
  const { theme, isDark } = useHabitData();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const activeIndex = pathname.startsWith('/calendario') ? 1 : 0;
  const barWidth = Math.max(width - 48, 0);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: {
          fontFamily: 'Inter-Bold',
          fontSize: 12,
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: 20,
          left: 24,
          right: 24,
          height: 64,
          paddingTop: 10,
          paddingBottom: 10,
          backgroundColor: 'transparent',
          borderRadius: 34,
          shadowColor: '#000',
          shadowOpacity: 0.16,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 },
          elevation: 12,
        },
        // Mesmo material do cabeçalho Liquid Glass: BlurView nativo, fallback em rgba na web.
        tabBarBackground: () => (
          <View style={styles.barWrap}>
            {Platform.OS === 'web' ? (
              <View
                style={[
                  styles.barGlass,
                  { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
                ]}
              />
            ) : (
              <BlurView
                intensity={isDark ? 40 : 55}
                tint={isDark ? 'dark' : 'light'}
                style={[styles.barGlass, styles.barGlassBorder]}
              />
            )}
            <GlassIndicator activeIndex={activeIndex} barWidth={barWidth} />
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hoje',
          tabBarLabelStyle: { display: 'none' },
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} Icon={Flame} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendário',
          tabBarLabelStyle: { display: 'none' },
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} Icon={Cat} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const BAR_HEIGHT = 64;
const TAB_COUNT = 2;
const CAPSULE_WIDTH = 54;
const CAPSULE_HEIGHT = 38;

const styles = StyleSheet.create({
  barWrap: {
    flex: 1,
  },
  barGlass: {
    flex: 1,
    borderRadius: 34,
    overflow: 'hidden',
  },
  barGlassBorder: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  capsule: {
    position: 'absolute',
    top: (BAR_HEIGHT - CAPSULE_HEIGHT) / 2,
    width: CAPSULE_WIDTH,
    height: CAPSULE_HEIGHT,
    borderRadius: CAPSULE_HEIGHT / 2,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.14)',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  capsuleFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  capsuleSheen: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: CAPSULE_HEIGHT / 2,
  },
  capsuleBorder: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: CAPSULE_HEIGHT / 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
  },
});
