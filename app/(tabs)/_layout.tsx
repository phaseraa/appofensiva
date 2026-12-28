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
import { Cat, Flame, ShoppingBag } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useHabitData } from '@/hooks/useHabitData';
import { playTabSound } from '@/utils/playTabSound';
import { useTutorialTarget } from '@/hooks/useTutorialTargets';

function TabIcon({
  focused,
  Icon,
  color,
}: {
  focused: boolean;
  Icon: typeof Flame;
  color: string;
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

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Reanimated.View style={iconStyle}>
      <Icon size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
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
  { Icon: ShoppingBag, label: 'Loja', routeName: 'loja' },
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
  const catTabRef = useTutorialTarget('tab-calendario');
  const shopTabRef = useTutorialTarget('tab-loja');
  const { width: windowWidth } = useWindowDimensions();
  const [barWidth, setBarWidth] = useState(Math.max(windowWidth - 48, 0));

  // Anim continua em useRef: nenhum re-render reinicia a mola no meio do gesto.
  const position = useRef(new Animated.Value(state.index)).current;
  const lastRouteRef = useRef(state.routes[state.index]?.key);

  useEffect(() => {
    const routeKey = state.routes[state.index]?.key;
    if (routeKey === lastRouteRef.current) return;
    lastRouteRef.current = routeKey;
    void playTabSound();
    // Vibração sutil para complementar o som de toque (indisponível na web).
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    Animated.spring(position, {
      toValue: state.index,
      stiffness: 260,
      damping: 22,
      useNativeDriver: true,
    }).start();
  }, [state.index, state.routes, position]);

  const tabWidth = (barWidth - 2 * BAR_PAD_X) / TAB_COUNT;

  const capsuleStyle = {
    transform: [
      {
        translateX: position.interpolate({
          inputRange: [0, TAB_COUNT - 1],
          outputRange: [0, tabWidth * (TAB_COUNT - 1)],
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
          pointerEvents="none"
          style={[
            styles.barGlassFill,
            { backgroundColor: 'rgba(255,255,255,0.14)' },
          ]}
        />
      ) : (
        <BlurView
          pointerEvents="none"
          intensity={isDark ? 40 : 55}
          tint={isDark ? 'dark' : 'light'}
          style={styles.barGlassFill}
        />
      )}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.capsule,
          { left: BAR_PAD_X, width: tabWidth },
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
        const tutorialRef =
          tab.routeName === 'calendario' ? catTabRef : tab.routeName === 'loja' ? shopTabRef : undefined;
        return (
          <Pressable
            key={tab.routeName}
            ref={tutorialRef}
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
      <Tabs.Screen
        name="loja"
        options={{
          title: 'Loja',
        }}
      />
    </Tabs>
  );
}

const BAR_HEIGHT = 58;
const BAR_PAD_X = 6;
const TAB_COUNT = 3;

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: BAR_PAD_X,
    backgroundColor: 'transparent',
    borderRadius: 29,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  barGlassFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 29,
    overflow: 'hidden',
  },
  capsule: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.16)',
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
    height: 24,
  },
  capsuleBorder: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
