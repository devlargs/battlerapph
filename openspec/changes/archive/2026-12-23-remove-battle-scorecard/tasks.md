# Tasks

## 1. Remove the scorecard

- [x] 1.1 Delete the "Your scorecard" section and its `roundWinners`, `roundNotes`, `scorecardRounds` and `yourCardVerdict` code from `apps/web/src/components/BattleDetail.tsx`; verify `grep -i scorecard` only matches the judges' empty-state hint and `npx turbo run typecheck --filter=webapp` passes
- [x] 1.2 Run `npm run test` and `npm run typecheck` from the root and verify both pass

## Workflow follow-up

- Archive the change once verified.
