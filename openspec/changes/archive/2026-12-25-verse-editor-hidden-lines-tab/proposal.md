# Proposal

## Why

Hidden lines (music, crowd talk, host remarks) stay between the lyrics in the verse editor. They get in the way of reading, selecting and grouping the lines that matter, so an admin cannot ignore them.

## What Changes

- The verse editor gets two tabs above its list, **Lyrics** and **Hidden lyrics**, each with its number of lines. The editor opens on Lyrics.
- Hiding a line moves it from Lyrics to Hidden lyrics; showing it moves it back to its place.
- Search, selecting, dragging, collapsing speakers and following the video work on the open tab's lines only. Hidden lines no longer break up a verse group selection or a speaker's run in Lyrics.
- The "Hidden" label, the dimming and the "N hidden" note on collapsed rows go away: the tab says it.
- **Conflict with the current spec:** "Hidden lines are kept" says a hidden line stays in its place in the list, dimmed and labelled. This change replaces that.

Saving, the stored data and the public site do not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: hidden lines move to their own tab; hiding, following the video and collapsing are described per tab.

## Impact

`apps/admin/src/pages/Verses` (editor workspace, its rows, `lib/speaker-runs.ts`), `apps/admin/CLAUDE.md`, `apps/admin/CHANGELOG.md`. No migration, dependency or API change.
