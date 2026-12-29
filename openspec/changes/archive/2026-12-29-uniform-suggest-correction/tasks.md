# Tasks

## 1. Service and data

- [x] 1.1 `submit` accepts league feedback with field `facts`; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`; deploy the function.
- [x] 1.2 `FactsCorrectionPage` gains `league`, with a test; `packages/data/CLAUDE.md`.

## 2. Website

- [x] 2.1 `SuggestCorrectionButton` replaces the hand-made controls in the event, venue, tournament and emcee headers.
- [x] 2.2 The emcee profile's control and form title read "Suggest a correction".
- [x] 2.3 `lib/league-facts.ts` with a test, and "Suggest a correction" in the league header with `page="league"`, with a test.
- [x] 2.4 Settings and about page wording; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 3. Admin

- [x] 3.1 `leagueFactsSummary`, the `league` review kind, and Accept leaves the league unchanged, with tests; `apps/admin/CHANGELOG.md`.

## 4. Checks

- [x] 4.1 `npm run test`, `npm run typecheck` and `npm run lint` pass; the control looks the same on the changed pages in a browser.
