import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

const tabIcons = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  planner: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  notes: { ios: 'note.text', android: 'description', web: 'description' },
  assistant: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  more: { ios: 'ellipsis.circle', android: 'more_horiz', web: 'more_horiz' },
} as const;

function TabIcon({ name, color }: { name: keyof typeof tabIcons; color: ColorValue }) {
  return <SymbolView name={tabIcons[name]} tintColor={color} size={24} />;
}

export default function TabLayout() {
  const { colors } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <TabIcon name="index" color={color} />,
        }}
      />
      <Tabs.Screen
        name="planner"
        options={{
          title: 'Planner',
          tabBarIcon: ({ color }) => <TabIcon name="planner" color={color} />,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: 'Notes',
          tabBarIcon: ({ color }) => <TabIcon name="notes" color={color} />,
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Assistant',
          tabBarIcon: ({ color }) => <TabIcon name="assistant" color={color} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => <TabIcon name="more" color={color} />,
        }}
      />
    </Tabs>
  );
}
