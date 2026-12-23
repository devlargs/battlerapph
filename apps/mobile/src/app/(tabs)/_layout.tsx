import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { SearchButton } from '#/components/SearchButton';
import { useTheme } from '#/theme/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'battles', title: 'Battles', icon: 'mic' },
  { name: 'emcees', title: 'Emcees', icon: 'people' },
  { name: 'events', title: 'Events', icon: 'calendar' },
  { name: 'more', title: 'More', icon: 'menu' },
];

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerRight: () => <SearchButton />,
        headerStyle: { backgroundColor: colors['bg-inset'] },
        headerTintColor: colors.fg,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors['fg-subtle'],
        tabBarStyle: { backgroundColor: colors['bg-inset'], borderTopColor: colors.line },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            headerTitle: tab.name === 'index' ? 'Battle Rap PH' : tab.title,
            tabBarButtonTestID: `tab-${tab.name}`,
            tabBarIcon: ({ color, size }) => <Ionicons name={tab.icon} color={String(color)} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
