# Tasks

## 1. Database

- [x] 1.1 Add a migration with `public.battle_reviews` (`rev` id prefix), checks, unique `(battle_id, created_by)`, index, `touch_updated_at`, RLS and column grants, the hourly rate-limit trigger and `web_battle_reviews` granted to `anon, authenticated`
- [x] 1.2 Add `tools/src/migration-checks/battle-reviews.mjs`: post, edit, delete own; duplicate, bad rating, empty and 2001-character text refused; anon post refused; editing another's review changes nothing; admin delete works; 11th review in an hour refused; list order, total and average; account and battle deletion cascade
- [x] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [x] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared data package

- [x] 2.1 Add `fetchBattleReviews`, `fetchMyBattleReview`, `createBattleReview`, `updateBattleReview`, `deleteBattleReview`, `battleReviewsQueryOptions` and types in `packages/data`, mapping `rate_limited` and the unique conflict to `DataError` messages, with tests

## 3. Website

- [x] 3.0 Reuse the sign-in dialog store (`store/useAuthPrompt.ts`, already there)
- [x] 3.1 Add `use-battle-reviews` (paged query plus create/update/delete mutations), loaded in the browser only (see design: the cached page would show a stale list)
- [x] 3.2 Replace the local reviews in `BattleDetail.tsx`: count and average, list with "Show more", own review with Edit/Delete, admin Delete, form without the name field, "Sign in to review" for signed-out visitors
- [x] 3.3 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: battle reviews are now saved and visible to everyone"

## 4. Verify

- [x] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [x] 4.2 Against the remote project: post, edit and delete a review; confirmed with a temporary account, removed afterwards; a second account and an admin delete are covered by the migration checks only
