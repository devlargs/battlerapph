# Proposal

## Why

Some lyrics on the site are automatic drafts nobody has checked yet. The battle page shows them exactly like checked ones, so visitors take misheard words as the real lines.

## What Changes

- The battle page's lyrics heading shows a "Draft" badge with an info icon while the battle's verses are not published (status "In Progress" in the admin).
- Hovering or pressing the badge shows a short note: the lyrics have not been checked by hand yet, and a person will transcribe them later on.
- The badge goes away once an admin publishes the verses.
- Out of scope: watch mode, the mobile app, battle lists and the admin console.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-detail`: a new requirement for the draft badge and its note.

## Impact

- `supabase`: a migration adds `isDraft` to `web_battle_detail`, with a check in `tools`.
- `packages/data`: `BattleDetail.isDraft`.
- `apps/web`: `BattleLyricsPanel.tsx`, `BattleDetail.tsx`, a new `DraftBadge` component, `styles.css`.
- No new dependency or environment variable.
