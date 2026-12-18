# CLAUDE.md

`@battlerapph/tokens`: every design value shared by the website
(`apps/web`) and the mobile app (`apps/mobile`): light and dark colours,
shadows, scrims and textures, fonts, type scale, line heights, tracking,
spacing, layout widths, radii and motion. The contract is the
`design-tokens` spec. **This package is the only place these values are
written** — never hard-code a token in an app.

## Layout

- `src/palette.ts`: `darkColors` / `lightColors` (`oklch(...)` strings,
  keyed by the CSS variable name: `bg`, `fg-muted`, `accent`, …).
- `src/effects.ts`: per-theme elevation shadows, scrim gradient stops,
  hatch and mesh texture colours.
- `src/scale.ts`: fonts, type sizes, spacing and radii in **pixels**,
  fluid display sizes as `{ min, fluid, max }`, line heights, tracking
  (em), motion.
- `src/render.ts`: `renderCss()` (CSS custom properties; sizes in rem,
  radii in px) and `nativeTokens()` / `renderNativeJson()` (hex or
  `rgba()` colours, pixel numbers; display sizes at `max`).
- `tokens.css` and `tokens.json` (package root) are **generated and
  committed**. The website imports `@battlerapph/tokens/tokens.css`; the
  mobile app's `tailwind.config.js` requires `@battlerapph/tokens/tokens.json`.

## Changing a token

1. Edit the value in `src/`.
2. `npm run tokens -w @battlerapph/tokens` to regenerate both files.
3. Commit the source and the generated files together. `npm run test`
   fails while either generated file is stale.

Adding a colour: add it to both `darkColors` and `lightColors`; the
website's `@theme` block in `apps/web/src/styles.css` maps the ones
Tailwind classes need.

## Rules

- Platform-neutral, no runtime dependencies, no build step (`main` points
  at `src/index.ts`), no comments, single quotes, semicolons.
- React Native has no `oklch()`: the app uses `toNativePalette()` or the
  JSON, never the raw strings.

## Commands

```bash
npm run test -w @battlerapph/tokens
npm run typecheck -w @battlerapph/tokens
npm run tokens -w @battlerapph/tokens   # regenerate tokens.css and tokens.json
```
