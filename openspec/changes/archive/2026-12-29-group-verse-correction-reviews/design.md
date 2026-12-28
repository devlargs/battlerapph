# Design

## Context

Corrections are one `feedbacks` row per line, and the website relies on that (one pending correction per line, updating and withdrawing each). `approve_line_correction` applies one row per call, rewriting `battles.verses` and rebuilding `battle_lines`. The list pages on the server, so grouping in the browser would give short pages and wrong totals.

## Goals / Non-Goals

**Goals:** one row, one read and one write per fan and battle, with a decision per line.

**Non-Goals:** changing how corrections are stored or sent.

## Decisions

- **Group in a view, `feedback_inbox`** (`security_invoker`, so the RLS of `feedbacks` still decides). It groups `verse` rows by battle, author and status; every other row, and a correction whose author's account is gone, stays on its own. PostgREST can filter, sort, count and page it like a table. It also carries the author's name and the record's slug, which saves the slug requests the list made. Grouping by status keeps a row's badge and actions unambiguous under the All filter.
- **A row carries its items** (`id`, `content`), so Accept and Reject on the row need no extra read, and Accept still sends the texts the admin was shown.
- **`admin_line_corrections(p_battle, p_ids)` returns the whole review in one call**: battle, items, transcript lines, which lines have rhyme tags, and annotation counts. The full transcript is sent once so a collapsed section can open without another request; only the corrected lines are rendered until then.
- **`review_line_corrections(p_battle, p_decisions)` applies approvals and rejections in one transaction** with one update of the battle, so the revision goes up by one and live updates fire once. All or nothing: if one line is stale, changed by the fan or already reviewed, nothing is saved and the review is read again. Partly applied reviews would leave the admin guessing what went live.
- **`approve_line_correction` delegates to it**, so the rules live in one place and a console that is already deployed keeps working.
- **Approve is preselected; a line that can no longer be applied starts as "Later"** and offers no Approve. The button names what it will do ("Approve 6, reject 1"), so View asks for no second confirmation. Accept on a row, where the diff is not on screen, still asks and lists the changes.
- **Words are compared with a longest common subsequence** and rendered as React text, so inserting a word marks that word only, and no markup is ever interpreted.

## Risks / Trade-offs

- A correction sent after the list was loaded is not in the open review → it stays pending and shows as a row on the next load.
- Counts now mean rows, not corrections → the row says how many lines it holds.
