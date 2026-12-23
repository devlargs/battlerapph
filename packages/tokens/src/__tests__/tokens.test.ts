import { describe, expect, it } from 'vitest';
import {
  darkColors,
  darkEffects,
  fontSizes,
  lightColors,
  lightEffects,
  nativeTokens,
  radii,
  renderCss,
  spacing,
} from '../index';

const NATIVE_COLOUR = /^(#[0-9a-f]{6}|rgba\(\d{1,3}, \d{1,3}, \d{1,3}, [\d.]+\))$/;

describe('themes', () => {
  it('light and dark define the same colours', () => {
    expect(Object.keys(lightColors).sort()).toEqual(Object.keys(darkColors).sort());
  });

  it('light and dark define the same elevation steps', () => {
    expect(Object.keys(lightEffects.elevation)).toEqual(Object.keys(darkEffects.elevation));
  });
});

describe('renderCss', () => {
  const css = renderCss();

  it('declares every colour for both themes', () => {
    for (const name of Object.keys(darkColors)) {
      expect(css.match(new RegExp(`--${name}: `, 'g'))).toHaveLength(2);
    }
  });

  it('declares the scale in rem and radii in px', () => {
    expect(css).toContain(`--size-sm: ${fontSizes.sm / 16}rem;`);
    expect(css).toContain(`--space-md: ${spacing.md / 16}rem;`);
    expect(css).toContain(`--r-md: ${radii.md}px;`);
  });
});

describe('nativeTokens', () => {
  const tokens = nativeTokens();

  it('gives every colour as hex or rgba', () => {
    for (const theme of Object.values(tokens.themes)) {
      for (const value of Object.values(theme.colors)) expect(value).toMatch(NATIVE_COLOUR);
      for (const shadow of Object.values(theme.elevation)) expect(shadow.color).toMatch(NATIVE_COLOUR);
    }
  });

  it('gives sizes as pixel numbers, display sizes at their largest', () => {
    expect(tokens.fontSizes.sm).toBe(15);
    expect(tokens.fontSizes.display).toBe(76);
    for (const value of Object.values(tokens.spacing)) expect(typeof value).toBe('number');
  });
});
