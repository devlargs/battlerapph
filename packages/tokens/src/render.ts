import { oklchToCss } from './convert';
import { effects, type Shadow, type ThemeEffects } from './effects';
import { palettes, type ColorScheme, type Palette } from './palette';
import {
  displaySizes,
  fonts,
  fontSizes,
  layout,
  lineHeights,
  motion,
  radii,
  spacing,
  tracking,
} from './scale';

const THEME_SELECTORS: Record<ColorScheme, string[]> = {
  dark: [':root', "[data-theme='dark']", '.keep-dark', '.on-art', '.brp-theme-dark'],
  light: ["[data-theme='light']", '.brp-theme-light'],
};

const HEADER =
  '/* Generated from @battlerapph/tokens. Edit packages/tokens/src, then run: npm run tokens -w @battlerapph/tokens */';

function rem(px: number): string {
  return px === 0 ? '0' : `${px / 16}rem`;
}

function fontStack(families: readonly string[]): string {
  return families.map((family) => (/^[a-z-]+$/.test(family) ? family : `'${family}'`)).join(', ');
}

function shadow(value: Shadow): string {
  return `${value.x} ${value.y}px ${value.blur}px ${value.color}`;
}

function block(selectors: string[], declarations: [string, string | number][]): string {
  const body = declarations.map(([name, value]) => `  --${name}: ${value};`).join('\n');
  return `${selectors.join(',\n')} {\n${body}\n}`;
}

function themeDeclarations(palette: Palette, theme: ThemeEffects): [string, string | number][] {
  return [
    ...Object.entries(palette),
    ...Object.entries(theme.elevation).map(([name, value]): [string, string] => [`elev-${name}`, shadow(value)]),
    ['elev-hot', '0 0 0 1px var(--line-strong)'],
    ['scrim', `linear-gradient(to top, ${theme.scrim.map((stop) => `${stop.color} ${stop.at}%`).join(', ')})`],
    ['hatch', `repeating-linear-gradient(-45deg, ${theme.hatch} 0 1px, transparent 1px 9px)`],
    [
      'mesh',
      `linear-gradient(${theme.mesh} 1px, transparent 1px), linear-gradient(90deg, ${theme.mesh} 1px, transparent 1px)`,
    ],
    ['mesh-size', `${theme.meshSize}px ${theme.meshSize}px`],
    ['grain-opacity', theme.grainOpacity],
  ];
}

function themeBlock(scheme: ColorScheme): string {
  const css = block(THEME_SELECTORS[scheme], themeDeclarations(palettes[scheme], effects[scheme]));
  return css.replace('{\n', `{\n  color-scheme: ${scheme};\n`);
}

function scaleDeclarations(): [string, string | number][] {
  return [
    ['face-display', fontStack(fonts.display)],
    ['face-body', fontStack(fonts.body)],
    ['face-data', fontStack(fonts.data)],
    ...Object.entries(fontSizes).map(([name, px]): [string, string] => [`size-${name}`, rem(px)]),
    ...Object.entries(displaySizes).map(([name, size]): [string, string] => [
      `size-${name}`,
      `clamp(${rem(size.min)}, ${size.fluid}, ${rem(size.max)})`,
    ]),
    ...Object.entries(lineHeights).map(([name, value]): [string, number] => [`lh-${name}`, value]),
    ...Object.entries(tracking).map(([name, value]): [string, string] => [
      `track-${name}`,
      value === 0 ? '0' : `${value}em`,
    ]),
    ...Object.entries(spacing).map(([name, px]): [string, string] => [`space-${name}`, rem(px)]),
    ['measure', `${layout.measureCh}ch`],
    ['shell', rem(layout.shell)],
    ['rule', `${layout.rule}px`],
    ...Object.entries(radii).map(([name, px]): [string, string] => [`r-${name}`, `${px}px`]),
    ['dur-fast', `${motion.durations.fast}ms`],
    ['dur', `${motion.durations.base}ms`],
    ['dur-slow', `${motion.durations.slow}ms`],
    ...Object.entries(motion.curves).map(([name, points]): [string, string] => [
      `curve-${name}`,
      `cubic-bezier(${points.join(', ')})`,
    ]),
  ];
}

export function renderCss(): string {
  return [HEADER, themeBlock('dark'), themeBlock('light'), block([':root'], scaleDeclarations())].join('\n\n') + '\n';
}

function nativeTheme(scheme: ColorScheme) {
  const theme = effects[scheme];
  const colors = Object.fromEntries(
    Object.entries(palettes[scheme]).map(([name, value]) => [name, oklchToCss(value)]),
  );
  const elevation = Object.fromEntries(
    Object.entries(theme.elevation).map(([name, value]) => [name, { ...value, color: oklchToCss(value.color) }]),
  );
  return {
    colors,
    elevation,
    scrim: theme.scrim.map((stop) => ({ color: oklchToCss(stop.color), at: stop.at / 100 })),
    hatch: oklchToCss(theme.hatch),
    mesh: oklchToCss(theme.mesh),
  };
}

export function nativeTokens() {
  return {
    themes: { dark: nativeTheme('dark'), light: nativeTheme('light') },
    fonts,
    fontSizes: {
      ...fontSizes,
      ...(Object.fromEntries(Object.entries(displaySizes).map(([name, size]) => [name, size.max])) as Record<
        keyof typeof displaySizes,
        number
      >),
    },
    lineHeights,
    tracking,
    spacing,
    radii,
    layout: { shell: layout.shell, rule: layout.rule },
    motion,
  };
}

export function renderNativeJson(): string {
  return `${JSON.stringify(nativeTokens(), null, 2)}\n`;
}
