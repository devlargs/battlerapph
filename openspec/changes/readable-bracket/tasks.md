# Tasks

## 1. Bracket

- [ ] 1.1 Add `isChampionSide` to `apps/web/src/lib/tournament-view.ts` with tests; verify `npx vitest run src/lib/tournament-view.test.ts`
- [ ] 1.2 Redraw matches, connectors and the champion in `Bracket.tsx`, stacked below 1024px and two-sided from it; verify in the browser at 320, 375, 768, 1024 and 1280px
- [ ] 1.3 Turn the zoom canvas off below 1024px in `ZoomViewport.tsx`; verify zoom, fit and drag still work from 1024px
- [ ] 1.4 Check 4-entrant, 2v2, hidden-results and light-theme brackets

## 2. Checks

- [ ] 2.1 Add a line to `apps/web/CHANGELOG.md`
- [ ] 2.2 `npm run test` and `npm run typecheck` pass from the root
