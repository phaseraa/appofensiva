import { Tabs } from 'expo-router';
import { Flame, CalendarDays, ListChecks } from 'lucide-react-native';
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
  return <Icon size={24} color={String(color)} strokeWidth={focused ? 2.5 : 2} />;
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
          height: 64,
          paddingTop: 8,
          backgroundColor: theme.card,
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
      <Tabs.Screen
        name="metas"
        options={{
          title: 'Metas',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} Icon={ListChecks} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
