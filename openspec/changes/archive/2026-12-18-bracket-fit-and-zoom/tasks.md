# Tasks

## 1. Zoom maths

- [x] 1.1 Add `apps/web/src/lib/bracket-zoom.ts` (fit scale, clamping, step, anchored scroll) with `bracket-zoom.test.ts`; verify `npx vitest run src/lib/bracket-zoom.test.ts` passes

## 2. Zoomable bracket

- [x] 2.1 Wrap the bracket in a viewport that measures it, fits it on load and resize, and scales it; verify the whole 16-entrant bracket shows without sideways scroll
- [x] 2.2 Add zoom in / zoom out / fit buttons with disabled states at the limits; verify by typecheck and in the browser
- [x] 2.3 Add ctrl/cmd + wheel, trackpad pinch, two-finger touch pinch and mouse drag-to-pan that keeps link clicks working; verify by typecheck
- [x] 2.4 Add a plain-language line to `apps/web/CHANGELOG.md` under `## [Unreleased]`

## 3. Checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass

## Workflow follow-up

- Archive the change once verified.
- Commit locally to `staging`.
