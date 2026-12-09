const fs = require('node:fs');
const path = require('node:path');

const palette = fs.readFileSync(
  path.join(__dirname, '..', '..', 'packages', 'tokens', 'src', 'palette.ts'),
  'utf8'
);
const names = [...new Set([...palette.matchAll(/^\s+'([a-z0-9-]+)': 'oklch/gm)].map((m) => m[1]))];
const colors = Object.fromEntries(names.map((name) => [name, `var(--${name})`]));

module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
    },
  },
  plugins: [],
};
