# Tasks

## 1. Data

- [x] 1.1 Add a migration returning `isDraft` from `web_battle_detail`, with a check covering In Progress and Published; verify with `npm run test -w battlerapph-tools`
- [x] 1.2 Add `isDraft` to `BattleDetail` in `packages/data`
- [x] 1.3 Apply the migration to the hosted project and confirm the answer for `g-clown-vs-yuniko`

## 2. Battle page

- [x] 2.1 Add `DraftBadge` (hover, press, Escape, press elsewhere) with a component test
- [x] 2.2 Show it in the `BattleLyricsPanel` heading when the battle is a draft
- [x] 2.3 Add CHANGELOG lines in `apps/web` and `supabase`

## 3. Verification

- [x] 3.1 Look at the badge and open note on desktop and at 320 px, dark and light
- [x] 3.2 `npm run test` and `npm run typecheck` pass from the repo root
