import { palettes, toNativePalette, type ColorName, type ColorScheme } from '@battlerapph/tokens';

export type NativeColors = Record<ColorName, string>;

export const nativePalettes: Record<ColorScheme, NativeColors> = {
  light: toNativePalette(palettes.light),
  dark: toNativePalette(palettes.dark),
};

export function resolveScheme(value: string | null | undefined): ColorScheme {
  return value === 'light' ? 'light' : 'dark';
}

export function cssVariables(colors: NativeColors): Record<`--${string}`, string> {
  return Object.fromEntries(
    Object.entries(colors).map(([name, value]) => [`--${name}`, value])
  ) as Record<`--${string}`, string>;
}
