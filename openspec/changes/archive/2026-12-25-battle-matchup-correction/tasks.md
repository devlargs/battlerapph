# Tasks

## 1. Database and service

- [x] 1.1 Migration adding `matchup` to `feedback_field`; migration check that battle feedback with field `matchup` inserts. Verify with `npm run test -w battlerapph-tools`.
- [x] 1.2 `submit` accepts optional `matchup` for battles and refuses other battle fields. Apply the migration and deploy the function to the remote project.

## 2. Data package

- [x] 2.1 `MATCHUP_CORRECTION_MAX`, `validateMatchupCorrection`, `submitMatchupCorrection`, `matchupCorrectionMessage`, `matchupLineup`, exported, with tests; `packages/data/CLAUDE.md`.

## 3. Website

- [x] 3.1 `hooks/use-matchup-correction-form.ts` and `components/battle/SuggestMatchupCorrectionDialog.tsx`; "Suggest a correction" in the battle page's emcee section head. Verify with a component test and the web typecheck.
- [x] 3.2 "Your feedback" labels matchup items "Battle · Matchup"; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [x] 4.1 `FeedbackField` gains `matchup`; `FeedbackModal` shows lineup and suggestion and approves without applying. Verify with the admin tests.

## 5. Integration

- [x] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
