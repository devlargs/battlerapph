# Proposal

## Why

The admin verse editor keeps an in-memory snapshot of each battle's verses for the whole session and prefers it over the server's data (issue #21). If the verses change after the editor was opened (another admin, the Verses-page lines modal), reopening the editor shows the old snapshot, and the next save silently overwrites the newer transcription work.

## What Changes

- Battles get a verses revision number that every verse save increments.
- The verse save takes the revision the editor started from and is rejected with a clear "changed elsewhere" error when it no longer matches, so a save based on stale data cannot overwrite newer verses. Callers that send no revision keep the old behaviour (so a deployed admin keeps working until it is rebuilt).
- The editor remembers unsaved edits only after the first real edit, tagged with the revision they started from, and on reopening uses them only when that revision is still the server's; otherwise it drops them and shows the server version.
- The editor waits for a fresh fetch before deciding, and both the editor page and the lines modal send the revision they loaded.

## Capabilities

### New Capabilities

### Modified Capabilities
- `verse-editing`: "Saving is all-or-nothing" gains rejection of stale saves; adds new requirement "Editor never restores outdated edits".

## Impact

- New migration: `battles.verses_revision`, `save_battle_verses` replaced (new optional `p_expected_revision`, returns the new revision), plus a migration check.
- Admin: `src/api/battles.ts`, `src/api/verse-normalization.ts`, `src/types/database.ts`, `src/utils/handleApiError.ts`, `pages/Verses/BattleVersesPage.tsx`, `pages/Verses/lib/battle-verses-editor-cache.ts`, `pages/Verses/components/VerseLinesModal.tsx`.
- No new dependencies or environment variables.
