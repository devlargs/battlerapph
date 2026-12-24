# Design

## Context

`useLineCorrections(battleId)` keeps a per-line map (sending, pending, failed) in component state. The battle page and watch mode each mount their own copy, and neither reads what the server already holds. Corrections are `feedbacks` rows with `page = 'verse'`, `page_id = <battle id>` and JSON content `{ lineId, lineUid, original, suggested }`.

## Decisions

- **Read the table directly, no new SQL function.** RLS ("own or admin read") already exposes a user's own rows. The query filters `page = 'verse'`, `page_id`, `status = 'pending'` and `created_by = <user id>`; the explicit author filter keeps an admin from seeing other people's corrections as their own. It selects only `content`.
- **One TanStack query per battle and user** (`['my-pending-line-corrections', battleId, userId]`), enabled only when signed in, so both transcripts share one cache entry. After a successful (or "already pending") send the hook adds the line to that cache entry, which is what carries the label from the battle page to watch mode without a refetch.
- **Match by uid, then by id**, the same rule the `submit` function uses for duplicates (`sameLine`). The hook receives the transcript's lines to resolve a stored uid to the current line id.
- **Local state wins.** A line that is sending or failed in this panel shows that status; otherwise a server-side pending correction shows "Pending review".
- **No visual change.** Watch mode already renders the `LineCorrectionBadge` (warn-soft label) and the battle page `lyric-pending`; they now also receive the loaded status.

## Risks

- The label lags up to the query's stale time (5 minutes) behind an admin's decision made while the page is open. Acceptable: a reload corrects it, and a re-send is refused or accepted by the server either way.
