# Tasks

## 1. Database

- [ ] 1.1 Add the migration: column, username index, `generate_username`, `web_user_feedback`, `web_last_updated_by`
- [ ] 1.2 Add `tools/src/migration-checks/user-pages.mjs`
- [ ] 1.3 Apply it to the remote project and confirm both functions answer the public key
- [ ] 1.4 Update `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`

## 2. Shared data layer

- [ ] 2.1 Add `showFeedback` to the profile, its setter, the two queries and their query options, with tests
- [ ] 2.2 Update `packages/data/CLAUDE.md`

## 3. Website

- [ ] 3.1 Share the feedback entry between "Your feedback" and the user page
- [ ] 3.2 Add `/user/$username` with paging, private, empty and not-found states, `noindex` and `no-store`
- [ ] 3.3 Add the Privacy section to settings
- [ ] 3.4 Add "Last updated by" to the battle, emcee, event, venue, league and tournament pages
- [ ] 3.5 Update the privacy policy and its date
- [ ] 3.6 Add tests, and update `apps/web/CLAUDE.md` and `apps/web/CHANGELOG.md`

## 4. Verification

- [ ] 4.1 `npm run test`, `npm run typecheck` and the web build pass
- [ ] 4.2 Check the user page, the credit and settings in a browser on a phone and a desktop width
