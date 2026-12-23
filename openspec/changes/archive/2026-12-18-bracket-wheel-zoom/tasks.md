# Tasks

## 1. Wheel zoom

- [x] 1.1 Add `wheelZoomFactor` to `apps/web/src/lib/bracket-zoom.ts` with unit tests for direction, delta-mode normalisation, clamping and pinch sensitivity; verify `npx turbo run test --filter=webapp` passes
- [x] 1.2 Update the wheel handler in `ZoomViewport.tsx` so mainly-vertical, non-shift wheel events zoom around the pointer (ctrl/cmd always zooms) and sideways/shift scroll is left to pan; verify with `npm run typecheck`

## Workflow follow-up

- Archive the change so `openspec/specs/tournament-pages` is updated.
