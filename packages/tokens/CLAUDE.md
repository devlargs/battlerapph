# CLAUDE.md

`@battlerapph/tokens`: the light and dark colour palette shared by the website
(`apps/web`) and the mobile app (`apps/mobile`). The contract is the
`mobile-browsing` spec ("Theme follows the device") and the website's
`src/styles/tokens.css`.

## Rules

- `src/palette.ts` holds `darkColors` and `lightColors`, keyed by the CSS
  variable names in `apps/web/src/styles/tokens.css` (`bg`, `fg-muted`,
  `accent`, …) with the same `oklch(...)` values. Only single colours live
  here; shadows, gradients, type and spacing stay in the CSS.
- `tokens.css` stays the website's source. Change a colour in both places:
  `apps/web/src/lib/palette-parity.test.ts` fails when they differ.
- React Native has no `oklch()`, so the app converts with
  `toNativePalette()` (hex, or `rgba()` for translucent colours).
- Same rules as `packages/utils`: platform-neutral, no runtime
  dependencies, no build step (`main` points at `src/index.ts`), no
  comments, single quotes, semicolons.

## Commands

```bash
npm run test -w @battlerapph/tokens
npm run typecheck -w @battlerapph/tokens
```
