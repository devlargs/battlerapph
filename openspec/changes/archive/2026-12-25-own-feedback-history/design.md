# Design

## Context

`feedbacks` rows are readable by their author (RLS "own or admin read") but there is no client update policy and no page shows them. Statuses are an enum (`pending`, `rejected`, `approved`). The submissions guard counts rows inserted in the last hour per user and per IP.

## Decisions

1. **Withdraw marks, never deletes.** Deleting would take the row out of the hourly count, letting someone send and withdraw in a loop past the limits, and would erase the admin's record. A new enum value `withdrawn` is added in its own migration, because Postgres cannot use a new enum value in the transaction that adds it.
2. **`withdraw_feedback(p_id)` is security definer** with `created_by = auth.uid() and status = 'pending'` in the update itself, raising `feedback_not_withdrawable` when no row matches. There is no client update policy to widen, so the narrow function is safer than a new RLS policy that would need column checks.
3. **`feedbacks_status_guard` trigger** (before update of status) raises `feedback_withdrawn` when leaving `withdrawn`, and `feedback_withdraw_not_pending` when entering it from anything but `pending`. The admin console's existing approve paths (emcee, league, venue, battle) write the record first and the status second, so the console also hides those buttons on withdrawn items; the trigger is the backstop.
4. **`web_my_feedback(p_status, p_limit, p_offset)` returns JSON** `{ items, totalCount }`. It is security invoker, filtered on `created_by = auth.uid()` (RLS would let an admin see everyone's), limit clamped 1–50. Each item: `id, page, pageId, field, status, content, createdAt, updatedAt, target { name, slug } | null`. Target names come from `battles`, `emcees`, `leagues` and `locations` columns that are already readable by clients. Line correction content stays JSON; the data package parses it into `{ original, suggested, lineAnchor }`, so the site can link to `/battles/<slug>#line-<uid>`.
5. **Web**: a `MyFeedbackSection` on the settings page using `useApiQuery`/infinite paging through a query option in `@battlerapph/data`, plus a withdraw mutation that patches the item in place. The confirm is inline (Withdraw → "Withdraw this? Yes / Keep"), because withdrawing cannot be undone.

## Risks / Trade-offs

- [The target was deleted] → `target` is null; the item shows "No longer on the site".
- [Old free-text battle feedback from the Mongo era] → shown as text under the battle name.
