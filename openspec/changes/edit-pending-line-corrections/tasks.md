# Tasks

## 1. Backend

- [ ] 1.1 Migration: `update_line_correction` and the reviewed text on `approve_line_correction`, with checks
- [ ] 1.2 Apply it to the Supabase project

## 2. Shared data and admin

- [ ] 2.1 Pending corrections carry their id; add `updateLineCorrection`, with tests
- [ ] 2.2 The admin sends the reviewed text when approving, and explains the refusal

## 3. Website

- [ ] 3.1 Queue sending, updating and withdrawing per line in `useLineCorrections`
- [ ] 3.2 Offer the pencil on pending lines, with "Update correction" and "Withdraw" in the editor
- [ ] 3.3 Test updating, withdrawing, their failures, and editing while still sending

## 4. Wrap up

- [ ] 4.1 Update the `CLAUDE.md` files and changelogs
- [ ] 4.2 `npm run test` and `npm run typecheck` pass
