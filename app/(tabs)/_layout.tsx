import { Tabs } from 'expo-router';
import { Flame, CalendarDays } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';

function TabIcon({
  focused,
  Icon,
  color,
  lit,
}: {
  focused: boolean;
  Icon: typeof Flame;
  color: unknown;
  lit?: boolean;
}) {
  const isFireLit = Boolean(lit);
  return (
    <Icon
      size={24}
      color={isFireLit ? '#FF4B4B' : String(color)}
      fill={isFireLit ? '#FF9600' : 'transparent'}
      strokeWidth={focused ? 2.5 : 2}
    />
  );
}

export default function TabsLayout() {
  const { theme, dayComplete } = useHabitData();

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
            <TabIcon focused={focused} Icon={Flame} color={color} lit={dayComplete} />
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
