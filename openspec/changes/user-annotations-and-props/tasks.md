# Tasks

## 1. Database

- [x] 1.1 Migration: `contribution_votes`, `public_contributions`, `web_contribution_votes`, `set_contribution_vote`, `web_user_annotations`, and `props` in `web_user_feedback`; covered by `tools/src/migration-checks/contribution-votes.mjs` and `user-pages.mjs`, with notes in `supabase/CLAUDE.md` and `supabase/CHANGELOG.md`. Verify with `npm run test -w battlerapph-tools`.
- [x] 1.2 Apply it to the remote project and confirm the functions answer with the public key.

## 2. Shared data

- [x] 2.1 Queries, query options and types in `packages/data`, listed in its `CLAUDE.md`. Verify with its tests.

## 3. Website

- [x] 3.1 Like and dislike control and its hook; verify with a component test (like, switch, take back, own item, signed out, failed save).
- [x] 3.2 User page: props, annotations list, votes on both lists, separate paging. Verify with `user-pages.test.tsx` and `user-page.test.ts`.
- [x] 3.3 Votes in the watch mode annotation panel, sign-in included. Verify with a component test.
- [x] 3.4 Privacy policy and privacy setting text, `apps/web/CLAUDE.md` and `CHANGELOG.md`. Verify by reading `/privacy`.

## 4. Checks

- [x] 4.1 `npm run test` and `npm run typecheck` pass, and the user page is checked in a browser on small and wide screens.
