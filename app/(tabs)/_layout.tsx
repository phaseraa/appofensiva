import { Tabs } from 'expo-router';
import { Platform, View, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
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
  const { theme, isDark } = useHabitData();
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      {focused ? (
        <LinearGradient
          pointerEvents="none"
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          colors={isDark ? [theme.primaryDark, theme.primary] : [theme.primary, theme.primaryDark]}
          style={[StyleSheet.absoluteFill, { borderRadius: 15, opacity: 0.22 }]}
        />
      ) : null}
      <Icon size={22} color={String(color)} strokeWidth={focused ? 2.5 : 2} />
    </View>
  );
}

export default function TabsLayout() {
  const { theme, isDark } = useHabitData();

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
        tabBarBackground: () =>
          Platform.OS === 'web' ? (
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

const styles = StyleSheet.create({
  barGlass: {
    flex: 1,
    borderRadius: 34,
    overflow: 'hidden',
  },
  barGlassBorder: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  iconWrap: {
    width: 48,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'transparent',
  },
});
