# Design

## Context

Measured on 2026-12-25 over all 1,377 battles: every one has transcript lines; 517 have no round signal at all; 995 have only placeholder speakers (`SPEAKER 07`), which the page maps to the emcees by how many lines each has; 1,345 first videos have `maxresdefault.jpg`.

## Decisions

- **Title fitting.** Try `league + event + year`, then `event + year`, then `league + year`, and take the first that fits 65 characters; only then truncate. Plain truncation would cut the year, which is what tells rematches apart. The league is not repeated when the event name already has it.
- **Speaker kinds.** Each transcript verse says whether its speaker is one of the battle's emcees. Emcees get an `<h4>`; a named other speaker (Anygma) gets the name as plain text; `SPEAKER nn` gets "Host / others", with consecutive ones merged into one block. `UNKNOWN` lines stay unlabelled as today, because they may be an emcee's.
- **Placeholders 01 and 04.** The mapping skipped these two as "the host". The numbers are arbitrary, and in 349 battles one of them is an emcee with a whole side of the battle. Every placeholder is now ranked by its lines; hosts speak far less, so they still fall out. Watch mode and the mobile app share the rule and gain the same fix. Unmapped 01 and 04 stay out of watch mode's navigation as before.
- **Clips.** Two or more numbered rounds give round clips, each starting at the round's first emcee line, one per round number. Otherwise the transcript is read as emcee turns: other speakers are ignored, turns under 8 lines (interjections) are dropped, and neighbouring turns by one emcee are joined. Verse clips are named "Verse N: A vs B" rather than after one emcee, because the emcee behind a placeholder is a guess, and not "Round N", because no round was recorded. Clips are in time order with distinct starts, 10 at most, and left out when there is only one.
- **Seek action** is added to every battle video, since `?t=` always works.
- **Thumbnail flag.** `battles.youtube_hd_thumbnail` (null = never checked). The refresh asks for the picture's headers; a network failure leaves the value alone. It is cleared with the other video details when the first link changes. Filling existing rows skips the row triggers so `updated_at`, which orders "latest battles" and dates the sitemap, does not move.
- **Other battles** come from a new function returning a few light rows per emcee. `web_emcee_battles` returns every battle with full cards and would undo the page-weight work. Six per emcee, or three each when there are more than two emcees. Rows have no pictures.
- **No transcript.** The issue leaves this to the owner; `noindex, follow` is chosen because it needs no new content and undoes itself. The sitemap applies the same rule so it never lists a page marked `noindex`. `web_sitemap_rows` becomes `security definer` to see whether lines exist; it returns only handles and dates.

## Risks

- A verse clip can start at the wrong speaker where the transcript's speaker split is wrong. The name stays true either way.
- New battles use the smaller share image until their first refresh.
