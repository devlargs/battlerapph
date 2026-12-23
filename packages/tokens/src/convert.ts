import type { Palette } from './palette';

const OKLCH_PATTERN =
  /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/;

function percentOrNumber(value: string, isPercent: boolean): number {
  const parsed = Number(value);
  return isPercent ? parsed / 100 : parsed;
}

function toGamma(linear: number): number {
  const value = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, value)) * 255);
}

export type Rgba = { r: number; g: number; b: number; a: number };

export function oklchToRgba(value: string): Rgba {
  const match = value.trim().match(OKLCH_PATTERN);
  if (!match) throw new Error(`Not an oklch colour: ${value}`);
  const lightness = percentOrNumber(match[1]!, match[2] === '%');
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const alpha = match[5] === undefined ? 1 : percentOrNumber(match[5], match[6] === '%');

  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);

  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    r: toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a: Math.round(alpha * 1000) / 1000,
  };
}

function hexPart(value: number): string {
  return value.toString(16).padStart(2, '0');
}

export function oklchToCss(value: string): string {
  const { r, g, b, a } = oklchToRgba(value);
  if (a === 1) return `#${hexPart(r)}${hexPart(g)}${hexPart(b)}`;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export function toNativePalette<P extends Palette>(palette: P): Record<keyof P, string> {
  const entries = Object.entries(palette).map(([name, value]) => [name, oklchToCss(value)]);
  return Object.fromEntries(entries) as Record<keyof P, string>;
}
