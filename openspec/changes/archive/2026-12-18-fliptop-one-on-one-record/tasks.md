# Tasks

## 1. Database

- [x] 1.1 Add a migration that replaces `emcee_records` to count only `ONE_VS_ONE` battles whose league slug is `fliptop`
- [x] 1.2 In the same migration, replace `web_battle_detail` so each emcee's record also requires the FlipTop league (copy the latest definition from `20261218000400_battle_parts.sql`)
- [x] 1.3 Add a migration check covering: FlipTop 1v1 counted; 2v2, Royal Rumble and other-league battles not counted; emcee with only team battles returns 0–0; battle page record matches

## 2. Apps and docs

- [x] 2.1 Update the admin `fetchEmceeRecords` doc comment
- [x] 2.2 Add changelog lines under `[Unreleased]` in `supabase/CHANGELOG.md` and `apps/web/CHANGELOG.md`

## 3. Verify and ship

- [x] 3.1 Run `npm run test` and `npm run typecheck`
- [x] 3.2 Apply the migration to the remote Supabase project and spot-check a profile record
