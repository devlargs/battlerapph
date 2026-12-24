# Proposal

## Why

"Pending review" on a corrected lyric line lives only in the memory of the panel that sent it. Reloading the page drops it, and so does moving between the battle page and watch mode, so a visitor who sent a correction sees no sign of it in watch mode and may send it again.

## What Changes

- "Pending review" comes from the server: a signed-in visitor's own corrections that are still waiting for review are loaded for the battle and marked on their lines, on the battle page transcript and in watch mode (synced and plain view).
- The label stays after a reload and when switching between the battle page and watch mode, until an admin approves or rejects the correction or the visitor withdraws it. **BREAKING** for "the rest of the visit" in the current "Sending a correction" requirement.
- A line with a waiting correction is matched by its stable line uid when it has one, else by its line number.
- Signed-out visitors load nothing and see no label.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `lyric-corrections`: "Pending review" is kept across reloads and shown in both transcripts from the visitor's own waiting corrections.

## Impact

- `packages/data`: a query for the caller's pending line corrections of one battle (`queries/my-feedback.ts`), its query options, tests.
- `apps/web`: `use-line-corrections.ts` and its two callers (`BattleLyricsPanel.tsx`, `LyricsSidebar.tsx`), hook test, `CHANGELOG.md`.
- No migration: the existing "feedbacks: own or admin read" policy already lets a user read their own rows. No edge function change, no new dependency.
