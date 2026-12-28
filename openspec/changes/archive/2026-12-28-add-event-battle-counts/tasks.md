# Tasks

## 1. Database

- [x] 1.1 Add the migration with `event_battle_count`, `event_video_count` and `event_video_status`, and a migration check covering no battles, none, some, all, parts and promos; `npm run test -w battlerapph-tools` passes
- [x] 1.2 Apply it to the hosted project and check that the API can select and filter on the columns

## 2. Admin console

- [x] 2.1 Read the counts and filter by video status in `api/events.ts`; verify with unit tests
- [x] 2.2 Add the Battles and Videos columns and the Battle videos dropdown to the Events page; verify with component tests
- [x] 2.3 Add the changelog lines

## 3. Whole-repo checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass
