# Tasks

## 1. Database

- [ ] 1.1 Add a migration with `public.battle_reviews` (`rev` id prefix), checks, unique `(battle_id, created_by)`, index, `touch_updated_at`, RLS and column grants, the hourly rate-limit trigger and `web_battle_reviews` granted to `anon, authenticated`
- [ ] 1.2 Add `tools/src/migration-checks/battle-reviews.mjs`: post, edit, delete own; duplicate, bad rating, empty and 2001-character text refused; anon post refused; editing another's review changes nothing; admin delete works; 11th review in an hour refused; list order, total and average; account and battle deletion cascade
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared data package

- [ ] 2.1 Add `fetchBattleReviews`, `createBattleReview`, `updateBattleReview`, `deleteBattleReview`, `battleReviewsQueryOptions` and types in `packages/data`, mapping `rate_limited` and the unique conflict to `DataError` messages, with tests

## 3. Website

- [ ] 3.0 Reuse the sign-in dialog store from `battle-community-votes` (add it if not there yet)
- [ ] 3.1 Add `use-battle-reviews` (paged query plus create/update/delete mutations) and prefetch the first page in the battle route loader
- [ ] 3.2 Replace the local reviews in `BattleDetail.tsx`: count and average, list with "Show more", own review with Edit/Delete, admin Delete, form without the name field, "Sign in to review" for signed-out visitors
- [ ] 3.3 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: battle reviews are now saved and visible to everyone"

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Against the remote project: post, edit and delete a review; confirm a second account sees it and cannot edit it; delete it as an admin
