import { describe, expect, it } from 'vitest';
import { darkColors, lightColors, oklchToCss, oklchToRgba, toNativePalette } from '../index';

describe('oklchToRgba', () => {
  it('converts black, white and a known blue', () => {
    expect(oklchToRgba('oklch(0% 0 0)')).toEqual({ r: 0, g: 0, b: 0, a: 1 });
    expect(oklchToRgba('oklch(100% 0 0)')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    const blue = oklchToRgba('oklch(45.2% 0.313 264.05)');
    expect(blue.b).toBeGreaterThan(250);
    expect(blue.r).toBeLessThan(5);
  });

  it('reads alpha as a percentage', () => {
    expect(oklchToRgba('oklch(100% 0 0 / 10%)').a).toBe(0.1);
  });

  it('rejects anything that is not oklch', () => {
    expect(() => oklchToRgba('#fff')).toThrow();
  });
});

describe('oklchToCss', () => {
  it('gives hex for solid colours and rgba for translucent ones', () => {
    expect(oklchToCss('oklch(100% 0 0)')).toBe('#ffffff');
    expect(oklchToCss('oklch(100% 0 0 / 24%)')).toBe('rgba(255, 255, 255, 0.24)');
  });
});

describe('palettes', () => {
  it('has the same names in both themes', () => {
    expect(Object.keys(lightColors).sort()).toEqual(Object.keys(darkColors).sort());
  });

  it('converts every colour for native use', () => {
    const native = toNativePalette(darkColors);
    for (const value of Object.values(native)) {
      expect(value).toMatch(/^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
    }
  });
});
