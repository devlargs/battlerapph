import '../../global.css';
import { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClientProvider } from '@tanstack/react-query';
import { configureAppData } from '#/data/client';
import { createAppQueryClient, refetchOnForeground } from '#/data/query-client';
import { ThemeProvider, useTheme } from '#/theme/theme';
import { usePortraitOutsideBattles } from '#/hooks/use-orientation-lock';

configureAppData();

function Navigation() {
  const { scheme, colors } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  usePortraitOutsideBattles();

  return (
    <NavigationThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.accent,
          background: colors.bg,
          card: colors['bg-inset'],
          text: colors.fg,
          border: colors.line,
        },
      }}
    >
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: colors.fg,
          headerTransparent: false,
          headerStyle: { backgroundColor: colors['bg-inset'] },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
        <Stack.Screen name="search" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="battles/[battleId]/index" options={{ title: '' }} />
        <Stack.Screen name="battles/[battleId]/watch" options={{ title: '' }} />
        <Stack.Screen name="emcees/[emceeId]" options={{ title: '' }} />
        <Stack.Screen name="events/[eventId]" options={{ title: '' }} />
        <Stack.Screen name="locations/index" options={{ title: 'Venues' }} />
        <Stack.Screen name="locations/[locationId]" options={{ title: '' }} />
        <Stack.Screen name="stats" options={{ title: 'Stats' }} />
        <Stack.Screen name="about" options={{ title: 'About' }} />
        <Stack.Screen name="submissions" options={{ title: 'Submissions' }} />
        <Stack.Screen name="+not-found" options={{ title: '' }} />
      </Stack>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [queryClient] = useState(createAppQueryClient);
  useEffect(() => refetchOnForeground(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Navigation />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
