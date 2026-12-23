import type { ColorScheme } from './palette';

export type Shadow = { x: number; y: number; blur: number; color: string };

export type GradientStop = { color: string; at: number };

export type ThemeEffects = {
  elevation: Record<'sm' | 'md' | 'lg' | 'poster', Shadow>;
  scrim: GradientStop[];
  hatch: string;
  mesh: string;
  meshSize: number;
  grainOpacity: number;
};

export const darkEffects: ThemeEffects = {
  elevation: {
    sm: { x: 0, y: 1, blur: 2, color: 'oklch(5% 0.01 260 / 30%)' },
    md: { x: 0, y: 4, blur: 12, color: 'oklch(5% 0.01 260 / 35%)' },
    lg: { x: 0, y: 12, blur: 40, color: 'oklch(5% 0.01 260 / 45%)' },
    poster: { x: 0, y: 24, blur: 60, color: 'oklch(5% 0.01 260 / 55%)' },
  },
  scrim: [
    { color: 'oklch(7% 0.014 260 / 96%)', at: 0 },
    { color: 'oklch(7% 0.014 260 / 78%)', at: 34 },
    { color: 'oklch(7% 0.014 260 / 18%)', at: 72 },
    { color: 'oklch(7% 0.014 260 / 0%)', at: 100 },
  ],
  hatch: 'oklch(100% 0 0 / 3.5%)',
  mesh: 'oklch(100% 0 0 / 2%)',
  meshSize: 44,
  grainOpacity: 0,
};

export const lightEffects: ThemeEffects = {
  elevation: {
    sm: { x: 0, y: 1, blur: 2, color: 'oklch(18% 0.02 262 / 8%)' },
    md: { x: 0, y: 4, blur: 12, color: 'oklch(18% 0.02 262 / 10%)' },
    lg: { x: 0, y: 12, blur: 40, color: 'oklch(18% 0.02 262 / 14%)' },
    poster: { x: 0, y: 24, blur: 60, color: 'oklch(18% 0.02 262 / 18%)' },
  },
  scrim: [
    { color: 'oklch(13% 0.02 262 / 94%)', at: 0 },
    { color: 'oklch(13% 0.02 262 / 74%)', at: 34 },
    { color: 'oklch(13% 0.02 262 / 16%)', at: 72 },
    { color: 'oklch(13% 0.02 262 / 0%)', at: 100 },
  ],
  hatch: 'oklch(18% 0.02 262 / 7%)',
  mesh: 'oklch(18% 0.02 262 / 5%)',
  meshSize: 44,
  grainOpacity: 0,
};

export const effects: Record<ColorScheme, ThemeEffects> = { light: lightEffects, dark: darkEffects };
