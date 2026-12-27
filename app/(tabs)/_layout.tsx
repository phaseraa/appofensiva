import { useEffect, useRef, useState } from 'react';
import { Tabs } from 'expo-router';
import { Animated, Platform, Pressable, View, StyleSheet, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { Cat, Flame } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';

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
    <Reanimated.View style={pulseStyle}>
      <Icon size={22} color={String(color)} strokeWidth={focused ? 2.5 : 2} />
    </Reanimated.View>
  );
}

type TabDescriptor = {
  Icon: typeof Flame;
  label: string;
  routeName: string;
};

const TABS: TabDescriptor[] = [
  { Icon: Flame, label: 'Hoje', routeName: 'index' },
  { Icon: Cat, label: 'Calendário', routeName: 'calendario' },
];

// Props que o expo-router entrega a uma tabBar customizada.
type LiquidTabBarProps = {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  navigateToTab: (routeKey: string) => void;
};

// Barra inferior Liquid Glass customizada: a cápsula ativa é UM ÚNICO
// Animated.View absoluto que desliza em mola até a aba ativa (state.index).
function LiquidTabBar({ state, navigateToTab }: LiquidTabBarProps) {
  const { theme, isDark } = useHabitData();
  const { width: windowWidth } = useWindowDimensions();
  const [barWidth, setBarWidth] = useState(Math.max(windowWidth - 48, 0));

  // Anim continua em useRef: nenhum re-render reinicia a mola no meio do gesto.
  const position = useRef(new Animated.Value(state.index)).current;
  const lastRouteRef = useRef(state.routes[state.index]?.key);

  useEffect(() => {
    const routeKey = state.routes[state.index]?.key;
    if (routeKey === lastRouteRef.current) return;
    lastRouteRef.current = routeKey;
    Animated.spring(position, {
      toValue: state.index,
      stiffness: 260,
      damping: 22,
      useNativeDriver: true,
    }).start();
  }, [state.index, state.routes, position]);

  const capsuleStyle = {
    transform: [
      {
        translateX: position.interpolate({
          inputRange: [0, TAB_COUNT - 1],
          outputRange: [0, (barWidth / TAB_COUNT) * (TAB_COUNT - 1)],
          extrapolate: 'clamp',
        }),
      },
    ],
  };

  const glassBody =
    Platform.OS === 'web' ? (
      <View style={styles.capsuleFill} />
    ) : (
      <BlurView intensity={30} tint="light" style={styles.capsuleFill} />
    );

  return (
    <View
      style={styles.bar}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - barWidth) > 0.5) setBarWidth(w);
      }}
    >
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

      <Animated.View
        pointerEvents="none"
        style={[
          styles.capsule,
          { left: barWidth / (TAB_COUNT * 2) - CAPSULE_WIDTH / 2 },
          capsuleStyle,
        ]}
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

      {TABS.map((tab, tabIndex) => {
        const focused = state.index === tabIndex;
        const color = focused ? theme.primary : theme.textMuted;
        return (
          <Pressable
            key={tab.routeName}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            accessibilityLabel={tab.label}
            style={styles.tabButton}
            onPress={() => {
              const route = state.routes[tabIndex];
              if (route) navigateToTab(route.key);
            }}
          >
            <TabIcon focused={focused} Icon={tab.Icon} color={color} />
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { theme } = useHabitData();

  return (
    <Tabs
      tabBar={(props) => <LiquidTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: {
          fontFamily: 'Inter-Bold',
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hoje',
        }}
      />
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendário',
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
  bar: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    height: BAR_HEIGHT,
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
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
