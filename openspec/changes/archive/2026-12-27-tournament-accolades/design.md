## Context

`emcees.accolades` is a `text[]` edited by hand in the admin's emcee form and returned by `web_emcee_detail`. Match results are written only by the `set_tournament_match` RPC; triggers already derive `is_complete` from the final (`20261225002000_tournament_completion.sql`). 19 tournaments are decided in the hosted database, and one accolade exists (Aklas), already in the target format.

## Decisions

- **Database triggers write `emcees.accolades`.** Any path that changes a result is covered, and every reader (web, mobile, admin, structured data) works unchanged. Computing accolades on read was rejected: the admin should see them in the same field as the hand-typed ones.
- **No ownership table.** A tournament's three accolade texts are exact and tournament names are unique, so the text itself identifies them. A hand-typed accolade with that exact text is treated as the tournament's.
- **Sync per tournament on a change of `winner_side` in the final or a semifinal**: remove each text from emcees who no longer earn it, append it to those who do. Rename uses `array_replace`, which keeps the order; delete uses `array_remove`.
- **Both losing semifinalists are "Semi-Finalist"**: brackets have no third-place match.
- **Trigger functions are `security definer`** and not callable by clients.
- **Backfill runs oldest tournament first**, so badges read chronologically.
- **Admin cache**: tournament writes also invalidate `emceeKeys.all`; the emcee form saves the whole accolade array, so a stale row would drop a new accolade.
- **Badges** use the site's existing tokens and square corners, in a list labelled "Accolades". The accolade's own emoji is the icon.

## Risks / Trade-offs

- An admin can still remove a tournament accolade in the emcee form; it returns the next time that tournament's final or semifinals change. Accepted: the form stays the place for manual control.
- An emcee form left open while another admin decides a final overwrites the new accolade on save. Rare; saving that match again after clearing it restores it.
- Hide results does not cover emcee profiles today (they show wins and losses), so badges are shown regardless.
