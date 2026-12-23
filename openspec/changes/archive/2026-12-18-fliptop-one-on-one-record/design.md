# Design

## Context

`battle_records` (view) lists every counted battle result with its `league_id` and `battle_type`. Two places turn it into an emcee record:

- `emcee_records(text[])`: used by `web_emcee_detail`, the emcee cards built by `web_battle_card`, and the admin emcee list.
- `web_battle_detail(text)`: builds each emcee's record inline, already filtered to `ONE_VS_ONE`.

`emcee_stats` (per-league and per-format breakdown) and the team record also read `battle_records` and stay as they are; they are the base for the future "other records" section.

## Decisions

- **Identify FlipTop by league slug `fliptop`.** The production database has one league, "Fliptop", slug `fliptop`. A flag column on leagues would be more flexible, but there is no admin UI for it and only one league; a slug lookup keeps the change to one migration. If the slug ever changes, the record falls to 0–0, which is visible and easy to fix. Alternative considered: league name match (less stable than the slug).
- **Filter in the functions, not in the view.** `battle_records` keeps every counted battle so team records and `emcee_stats` keep working.
- **No client change.** Field names and shapes stay the same, so web, `@battlerapph/data` and admin need no code edits (the admin doc comment on `fetchEmceeRecords` is updated).

## Risks / Trade-offs

- Emcees with only team or rumble battles now show 0–0 and 0% win rate. That is the intended meaning.
