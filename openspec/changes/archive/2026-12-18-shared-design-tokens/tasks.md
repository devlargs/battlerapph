# Tasks

## 1. Shared tokens package

- [x] 1.1 Add `effects.ts` (light/dark elevation, scrim, hatch, mesh) and `scale.ts` (fonts, type, line height, tracking, spacing, layout, radii, motion) with today's website values; export from `index.ts`; verify `npm run typecheck -w @battlerapph/tokens`
- [x] 1.2 Add `renderCss()` and `renderNativeJson()`, a generated-files test using file snapshots, a `tokens` script, and `exports` for `./tokens.css` and `./tokens.json`; generate both files; verify `npm run test -w @battlerapph/tokens`
- [x] 1.3 Add tests: light and dark have the same names, CSS contains every token as a custom property, JSON sizes are numbers and colours are hex/rgba; update `packages/tokens/CLAUDE.md`; verify tests pass

## 2. Website

- [x] 2.1 Import `@battlerapph/tokens/tokens.css` in `src/styles.css`, delete `src/styles/tokens.css` and `src/lib/palette-parity.test.ts`; verify the generated CSS declares the same custom properties as the deleted file (checked before deleting), then `npm run build -w webapp` succeeds
- [x] 2.2 Add a CHANGELOG line; verify `npm run typecheck` and `npm run test` for webapp

## 3. Mobile app

- [x] 3.1 Make `tailwind.config.js` read colours, font sizes, radii and spacing from `@battlerapph/tokens/tokens.json`; verify mobile typecheck and tests pass and the config loads under Node

## 4. Integration

- [x] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass (except the existing `@battlerapph/data` getLineProgress test, which already failed on staging and is unrelated)

## Workflow follow-up

- Archive the change and commit to `staging` locally.
