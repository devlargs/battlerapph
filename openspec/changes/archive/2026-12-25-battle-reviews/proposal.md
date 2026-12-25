# Proposal

## Why

The battle page has a "Reviews" section with a form (name or alias, 1–5 stars, text) that only adds the review to the page's memory and says "Review added on this device". Reviews vanish on reload and nobody else sees them. There is no reviews table in Supabase.

## What Changes

- New `battle_reviews` table: a 1–5 rating and a written review, one per signed-in user per battle, shown under the author's username.
- Anyone can read reviews; the author can edit or delete their own; admins can delete any.
- The battle page lists reviews newest first with the count and the average rating, and lets a signed-in visitor post, edit or delete their review. Signed-out visitors see a "Sign in to review" button that opens the sign-in dialog.
- The free-text "Name or alias" field is removed: reviews are always under the account's username.
- Posting is rate-limited in the database (10 reviews per user per hour).
- **Not included:** replies, likes, reporting, or an admin moderation page (admins delete from the battle page, like annotations).

## Capabilities

### New Capabilities

- `battle-reviews`: what a review holds, who may write, edit and delete it, limits and the public list.

### Modified Capabilities

- `battle-detail`: adds the Reviews requirement.

## Impact

- `supabase/`: one migration (table, RLS, rate-limit trigger, `web_battle_reviews`), `tools/src/migration-checks/battle-reviews.mjs`, `supabase/CHANGELOG.md`.
- `packages/data`: list, create, update, delete, query options and types.
- `apps/web`: `BattleDetail.tsx`, `components/battle/BattleReviews.tsx`, a `use-battle-reviews` hook, `CHANGELOG.md`.
- Uses the existing sign-in dialog store (`store/useAuthPrompt.ts`).
