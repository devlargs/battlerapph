# Proposal

## Why

Only the colours live in `@battlerapph/tokens` today, and even they are typed twice: once in the package and once in the website's `tokens.css`, held together by a parity test. Type, spacing, radii, shadows, gradients and motion exist only in the website's CSS, so the mobile app cannot use them. Changing the look means editing several places, and the mobile app drifts from the website.

## What Changes

- `@battlerapph/tokens` becomes the one place every design value is written: colours (light and dark), elevation shadows, scrims and textures, font families, type scale, line heights, letter spacing, spacing, layout widths, radii and motion.
- The package generates the website's token stylesheet (`tokens.css`) and a native-ready `tokens.json` (hex/rgba colours, pixel numbers) from those values. Both are committed; a test fails when either is out of date, and one command regenerates them.
- The website imports the generated stylesheet from the package. Its own `src/styles/tokens.css` and the palette parity test are removed. Nothing on the website changes visually.
- The mobile app's Tailwind config reads colours, type scale, spacing and radii from `tokens.json` instead of parsing the palette source, so `text-sm`, `rounded-md`, `p-md` and the colour classes mean the same as on the website. **Visual change on mobile:** the Tailwind type sizes move to the website's scale (for example `text-sm` 14px → 15px).
- The admin console is out of scope: it uses Mantine's default theme and no brand tokens.

## Capabilities

### New Capabilities
- `design-tokens`: one shared source for every colour and design value used by the website and the mobile app, and how each client receives them.

### Modified Capabilities

## Impact

- `packages/tokens`: new token modules, CSS and JSON renderers, generated files, tests, CLAUDE.md.
- `apps/web`: `src/styles.css` import, `src/styles/tokens.css` and `src/lib/palette-parity.test.ts` removed, CHANGELOG.
- `apps/mobile`: `tailwind.config.js`.
- No new dependencies, environment variables or database changes. Railway web watch paths already include `/packages/tokens/**`.
