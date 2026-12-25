# Proposal

## Why

Lines that do not belong in the public transcript ("🎵 Music 🎵", crowd talk, host chatter) can only be deleted today, which loses the text, its time and everything attached to it. Admins need to take a line off the site and keep it stored.

## What Changes

- Each line in the verse editor gets a Hide / Show button, and the selected-lines bar gets one for all selected lines. It is an ordinary edit: undoable, unsaved until Save.
- A hidden line stays in the editor, dimmed and labelled "Hidden", with its speaker, round, time, rhyme tags, references and verse group. Deleting stays available and still deletes.
- Hidden lines never reach the public: not the battle page, watch mode, the mobile app, search, line counts or quotes in references from other battles.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `verse-editing`: hiding and showing lines; saved lines become searchable only when not hidden.
- `battle-detail`: hidden lines, and what is attached only to them, are left out of the public battle.

## Impact

- `supabase`: one migration (line sync trigger, `web_find_line`, `web_battle_detail`, `web_recent_battles`) and its check. No new column or table: the flag lives in the line's JSON.
- `apps/admin`: verse editor, verse normalisation, line pickers, line correction review.
- No web or mobile code change, dependency or environment change.
