# Tasks

## 1. Database and service

- [ ] 1.1 Migration adding `tournament` to `feedback_page`; migration replacing `web_my_feedback` with a tournament target; migration check. Verify with `npm run test -w battlerapph-tools`.
- [ ] 1.2 `submit` accepts tournament feedback with field `facts`; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Apply the migrations and deploy the function to the remote project.

## 2. Data package

- [ ] 2.1 `FactsCorrectionPage` and `FeedbackPage` gain `tournament`; test; `packages/data/CLAUDE.md`.

## 3. Website

- [ ] 3.1 `lib/tournament-facts.ts` with `tournamentFactChoices` and a test.
- [ ] 3.2 "Suggest a correction" in the tournament header opening the facts dialog with `page="tournament"`. Verify with a dialog test and the web typecheck.
- [ ] 3.3 "Your feedback" labels tournament items "Tournament · Facts" and links to the tournament; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [ ] 4.1 `FeedbackPage` gains `tournament`; slug table; `useTournamentQuery`; `tournamentFactsSummary`; the feedback modal shows tournament corrections next to the tournament's facts and approves without applying. Verify with the admin tests; `apps/admin/CHANGELOG.md`.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
