import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Flame, CalendarDays } from 'lucide-react-native';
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
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Icon size={22} color={String(color)} strokeWidth={focused ? 2.5 : 2} />
    </View>
  );
}

export default function TabsLayout() {
  const { theme } = useHabitData();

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
          bottom: 14,
          left: 20,
          right: 20,
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: theme.card,
          borderRadius: 32,
          shadowColor: '#000',
          shadowOpacity: 0.12,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
          elevation: 10,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Hoje',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} Icon={Flame} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Calendário',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} Icon={CalendarDays} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(88, 204, 2, 0.14)',
  },
});
