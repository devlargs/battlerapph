# Tasks

## 1. Database and service

- [ ] 1.1 Migration check for an emcee `facts` feedback item and its "Your feedback" target. Verify with `npm run test -w battlerapph-tools`.
- [ ] 1.2 `submit` accepts emcee feedback with field `facts`; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Deploy the function to the remote project.

## 2. Data package

- [ ] 2.1 `FactsCorrectionPage` gains `emcee`; test; `packages/data/CLAUDE.md`.

## 3. Website

- [ ] 3.1 `lib/battle-history-choices.ts` with a test.
- [ ] 3.2 Shared `SuggestCorrectionButton`, dialog wording, and the button in the battle history head opening the dialog with `page="emcee"`. Verify with component tests.
- [ ] 3.3 Settings label "Emcee · Battle history" and empty-state copy; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [ ] 4.1 `battleHistorySummary`; the modal shows the correction next to the emcee's battle history, and both Approve and Accept only change the status. Verify with the admin tests; `apps/admin/CHANGELOG.md`.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
