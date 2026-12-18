# Design

## Context

`packages/tokens/src/palette.ts` holds the colours; `apps/web/src/styles/tokens.css` repeats them and adds shadows, gradients, type, spacing, radii and motion; `apps/web/src/lib/palette-parity.test.ts` keeps the colours in step. The mobile app (`apps/mobile`, NativeWind on Tailwind 3) converts the palette with `toNativePalette()` and its `tailwind.config.js` regex-parses `palette.ts` for colour names, because a CommonJS config cannot import the TypeScript source.

## Goals / Non-Goals

**Goals:** one place to edit any token; the website's computed CSS stays identical; the mobile app reads the same scale.

**Non-Goals:** loading the Barlow fonts in the mobile app (needs a new font dependency, so the families are exported but not wired); theming the admin console; the website's shadcn alias block (`--background`, `--primary`, …) and Tailwind `@theme` mapping, which are website wiring rather than values and stay in `apps/web`.

## Decisions

- **TypeScript is the source; CSS and JSON are generated and committed.** Modules: `palette.ts` (colours, unchanged), `effects.ts` (per-theme elevation, scrim, hatch, mesh), `scale.ts` (fonts, type, line height, tracking, spacing, layout, radii, motion). Sizes are pixel numbers; the CSS renderer emits `rem` (px / 16). Fluid display sizes are `{ min, fluid, max }` and render as `clamp()`; the JSON gives `max` as the native size.
  *Alternative:* keep `tokens.css` as the source and parse it in TS. Rejected: parsing CSS is fragile and the mobile app needs typed values.
- **Generation via Vitest file snapshots.** `src/__tests__/generated.test.ts` calls `renderCss()` / `renderNativeJson()` and uses `toMatchFileSnapshot('../../tokens.css')` (and `tokens.json`). `npm run test` fails if a file is stale; `npm run tokens -w @battlerapph/tokens` (`vitest run -u`) rewrites them. No new tool, works on macOS and Windows, and CI never writes snapshots.
  *Alternative:* a Node script. Rejected: needs a TS runner (new dependency) or extension-qualified imports.
- **Web imports `@battlerapph/tokens/tokens.css`** through a package `exports` entry, replacing `./styles/tokens.css`. Same selectors (`:root`, `[data-theme='dark']`, `.keep-dark`, `.on-art`, `.brp-theme-dark`, light equivalents) and property names, so no component changes.
- **Mobile Tailwind reads `@battlerapph/tokens/tokens.json`** via `require`, replacing the regex parse. Colours stay `var(--name)` (runtime theme switching keeps working via `vars()`); `fontSize`, `borderRadius` and named `spacing` keys come from the JSON in px.

## Risks / Trade-offs

- [Generated CSS differs subtly from the hand-written file] → render values verbatim (same oklch strings, same rem values) and compare the website build visually; the property set is checked by a test.
- [Mobile text sizes shift by ~1px] → intended, so both clients match; called out in the proposal.
- [Someone edits the generated file by hand] → the snapshot test fails and the file header says it is generated.
