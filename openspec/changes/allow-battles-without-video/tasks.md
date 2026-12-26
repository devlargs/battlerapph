# Tasks

## 1. Database

- [ ] 1.1 Add a migration replacing `save_battle` (`no_video_yet`, counts reset without links) and a check in `tools/src/migration-checks`; verify with the migration replay
- [ ] 1.2 Apply it to the hosted project; verify it is listed as applied

## 2. Console

- [ ] 2.1 Send `no_video_yet` and clear the picture when the links are removed in `src/api/battles.ts`; update the error text
- [ ] 2.2 Add the "No YouTube video yet" switch to the battle form; verify with form tests for create, update, removing and adding the link
- [ ] 2.3 Mark battles without a video in the Battles table

## 3. Website

- [ ] 3.1 Battle page and watch mode wording
- [ ] 3.2 "No video yet" in the lists; verify with a component test
- [ ] 3.3 Featured battle and search description; verify with a unit test

## 4. Wrap up

- [ ] 4.1 Changelogs and `supabase/CLAUDE.md`
- [ ] 4.2 Run the root tests and typecheck and the admin lint
