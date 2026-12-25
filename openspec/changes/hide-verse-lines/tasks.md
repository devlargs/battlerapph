# Tasks

## 1. Database

- [ ] 1.1 Migration: the line sync trigger skips hidden lines; `web_find_line` does not fall back for a hidden uid; `web_battle_detail` leaves out hidden lines and what hangs on them and clamps verse groups; `web_recent_battles` needs a shown line
- [ ] 1.2 Migration check in `tools/src/migration-checks/hidden-lines.mjs` covering the public battle, search, annotations, quotes and showing again
- [ ] 1.3 Apply the migration to the hosted project

## 2. Admin

- [ ] 2.1 Carry `hidden` through loading, editing, normalising and saving, with tests
- [ ] 2.2 Hide / Show on the row and in the selected-lines bar, "Hidden" badge, dimmed text, count in the collapsed row and page header, undo labels, editor tips
- [ ] 2.3 Mark hidden lines in the target line picker and the line correction review

## 3. Ship

- [ ] 3.1 Changelogs (`apps/admin`, `supabase`) and `supabase/CLAUDE.md`, `apps/admin/CLAUDE.md`
- [ ] 3.2 Root tests, typecheck and admin lint pass
