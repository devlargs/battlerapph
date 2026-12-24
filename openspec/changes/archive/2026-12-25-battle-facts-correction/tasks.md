# Tasks

## 1. Database and service

- [x] 1.1 Migration adding `facts` to `feedback_field`; migration check that battle feedback with field `facts` inserts. Verify with `npm run test -w battlerapph-tools`.
- [x] 1.2 `submit` accepts optional `facts` for battles; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Apply the migration and deploy the function to the remote project.

## 2. Data package

- [x] 2.1 `battle-facts-correction.ts`: `FACTS_CORRECTION_MAX`, `validateFactsCorrection`, `factsCorrectionContent`, `factsCorrectionMessage`, `submitFactsCorrection`, exported, with tests; `packages/data/CLAUDE.md`.

## 3. Website

- [x] 3.1 `lib/battle-facts.ts` gains `battleFactChoices(sections, resultsHidden)` with a test.
- [x] 3.2 `hooks/use-facts-correction-form.ts` and `components/battle/SuggestFactsCorrectionDialog.tsx`; "Suggest a correction" in the Battle facts section head. Verify with a component test and the web typecheck.
- [x] 3.3 "Your feedback" labels facts items "Battle · Facts"; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [x] 4.1 `FeedbackField` gains `facts`; the feedback modal shows the battle's facts next to the suggestion and approves without applying. Verify with the admin tests; `apps/admin/CHANGELOG.md`.

## 5. Integration

- [x] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
