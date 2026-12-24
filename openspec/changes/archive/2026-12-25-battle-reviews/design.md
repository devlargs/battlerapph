# Design

## Context

`BattleDetail.tsx` keeps `reviews` in `useState` with `{ id, author, rating, text, createdAt }`. Line annotations are the closest existing user-written content: `line_annotations` uses a `prefixed_id('ann')` id, `created_by` stamped by RLS/trigger, owner-or-admin update/delete, and the service treats a zero-row write as `unauthorized`. Profiles are private (`profiles: read own or admin`), so public author names come through a `security definer` read, as `web_battle_annotations` does.

## Goals / Non-Goals

**Goals:** persistent public reviews tied to accounts, editable by their authors, removable by admins, with a database-enforced rate limit.

**Non-Goals:** threaded replies, voting on reviews, reports, an admin moderation screen.

## Decisions

- **Schema.** `public.battle_reviews (id text pk default prefixed_id('rev'), battle_id text references battles on delete cascade, created_by uuid not null default auth.uid() references profiles on delete cascade, rating smallint check (rating between 1 and 5), body text check (length(trim(body)) between 1 and 2000), created_at, updated_at, unique (battle_id, created_by))`, `touch_updated_at` trigger, index `(battle_id, created_at desc)`.
- **RLS.** Insert for `authenticated` with `created_by = auth.uid()` (column grants: `battle_id`, `rating`, `body`); update own (rating and body only, via column grants); delete own or `is_admin()`. Select is own-or-admin for `authenticated` only, because an update or delete that names a row needs to see it; anon has no access to the table. Public reads go through the function below so usernames can be shown without opening `profiles`.
- **Read.** `web_battle_reviews(p_battle text, p_limit int default 20, p_offset int default 0)` returns JSON `{ items: [{ id, rating, body, createdAt, updatedAt, author: { id, username } }], total, average }`, newest first; `average` rounded to one decimal, `null` when there are none. `web_my_battle_review(p_battle)` returns the caller's own review in the same item shape (or `null`), since it may not be on the first page.
- **Rate limit.** A `before insert` trigger refuses an 11th review by the same user within an hour with `review_rate_limited` (SQLSTATE 54000), following the pattern of the submission limits migration.
- **One per battle.** A second post for the same battle is an edit in the UI; the unique constraint backs it up and the client maps the conflict to "You already reviewed this battle".
- **UI.** The form shows for signed-in visitors without a review; once they have one it shows as theirs with Edit / Delete. Admins see Delete on every review. The visitor's own review sits above the list and is left out of it. Paging is "Show more" in steps of 20.
- **No server rendering of reviews.** The battle page is cached for an hour, so a list rendered on the server would hide a review from the person who just posted it. Reviews load in the browser after the page opens.

## Risks / Trade-offs

- Public user-generated text without pre-moderation: admins can delete; reporting can come later.
- Usernames become public on reviews; usernames are already shown on annotations, so this does not expose anything new.
