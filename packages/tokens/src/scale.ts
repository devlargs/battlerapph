export type FluidSize = { min: number; fluid: string; max: number };

export const fonts = {
  display: ['Barlow Condensed', 'Barlow Condensed Fallback', 'Arial Narrow', 'ui-sans-serif', 'sans-serif'],
  body: ['Barlow', 'Barlow Fallback', 'ui-sans-serif', 'system-ui', 'sans-serif'],
  data: ['JetBrains Mono Variable', 'JetBrains Mono', 'ui-monospace', 'monospace'],
} as const;

export const fontSizes = {
  '2xs': 12,
  'xs': 13,
  'sm': 15,
  'base': 17,
  'lg': 17,
  'xl': 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 40,
} as const;

export const displaySizes = {
  'display-s': { min: 30, fluid: '5vw', max: 48 },
  'display': { min: 40, fluid: '7vw', max: 76 },
  'display-l': { min: 48, fluid: '9.5vw', max: 112 },
} as const satisfies Record<string, FluidSize>;

export const lineHeights = {
  tight: 0.94,
  snug: 1.15,
  normal: 1.5,
  loose: 1.75,
} as const;

export const tracking = {
  poster: 0,
  tight: -0.01,
  wide: 0.06,
  label: 0.08,
} as const;

export const spacing = {
  '3xs': 2,
  '2xs': 4,
  'xs': 8,
  'sm': 12,
  'md': 16,
  'lg': 24,
  'xl': 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

export const layout = {
  measureCh: 68,
  shell: 1280,
  rule: 1,
} as const;

export const radii = {
  'none': 0,
  'xs': 2,
  'sm': 2,
  'md': 3,
  'lg': 4,
  'xl': 6,
  'full': 9999,
} as const;

export const motion = {
  durations: { fast: 120, base: 180, slow: 280 },
  curves: {
    'out': [0.16, 1, 0.3, 1],
    'in': [0.4, 0, 1, 1],
    'in-out': [0.65, 0, 0.35, 1],
  },
} as const;
