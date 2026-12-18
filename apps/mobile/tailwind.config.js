const tokens = require('@battlerapph/tokens/tokens.json');

const colors = Object.fromEntries(
  Object.keys(tokens.themes.dark.colors).map((name) => [name, `var(--${name})`])
);
const px = (scale) => Object.fromEntries(Object.entries(scale).map(([name, value]) => [name, `${value}px`]));

module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      fontSize: px(tokens.fontSizes),
      spacing: px(tokens.spacing),
      borderRadius: px(tokens.radii),
    },
  },
  plugins: [],
};
