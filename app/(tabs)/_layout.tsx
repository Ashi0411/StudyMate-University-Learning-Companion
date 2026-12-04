import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

const tabIcons = {
  index: { ios: 'house.fill', android: 'home', web: 'home' },
  planner: { ios: 'graduationcap', android: 'school', web: 'school' },
  assistant: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  more: { ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' },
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
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarItemStyle: {
          paddingTop: 4,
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
          title: 'Academics',
          tabBarIcon: ({ color }) => <TabIcon name="planner" color={color} />,
        }}
      />
      <Tabs.Screen name="notes" options={{ href: null }} />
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
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon name="more" color={color} />,
        }}
      />
    </Tabs>
  );
}
