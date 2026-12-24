# Tasks

## 1. Database and service

- [ ] 1.1 Migration check for a location `facts` feedback item and its "Your feedback" target. Verify with `npm run test -w battlerapph-tools`.
- [ ] 1.2 `submit` accepts location feedback with field `facts`; `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Deploy the function to the remote project.

## 2. Data package

- [ ] 2.1 `FactsCorrectionPage` gains `location`; test; `packages/data/CLAUDE.md`.

## 3. Website

- [ ] 3.1 `lib/location-facts.ts` with `locationFactChoices` and a test.
- [ ] 3.2 "Suggest a correction" in the venue header opening the facts dialog with `page="location"`. Verify with a dialog test and the web typecheck.
- [ ] 3.3 Settings empty-state copy mentions venue pages; `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`.

## 4. Admin

- [ ] 4.1 `locationFactsSummary`; the feedback modal shows location facts corrections next to the venue's facts and approves without applying. Verify with the admin tests; `apps/admin/CHANGELOG.md`.

## 5. Integration

- [ ] 5.1 Root `npm run test`, `npm run typecheck` and `npm run lint` pass.
