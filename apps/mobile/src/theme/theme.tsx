import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';
import { vars } from 'nativewind';
import type { ColorScheme } from '@battlerapph/tokens';
import { cssVariables, nativePalettes, resolveScheme, type NativeColors } from './palette';

type Theme = { scheme: ColorScheme; colors: NativeColors };

const ThemeContext = createContext<Theme>({ scheme: 'dark', colors: nativePalettes.dark });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = resolveScheme(useColorScheme());
  const theme = useMemo(() => ({ scheme, colors: nativePalettes[scheme] }), [scheme]);
  const style = useMemo(() => vars(cssVariables(theme.colors)), [theme]);

  return (
    <ThemeContext.Provider value={theme}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
