# Tasks

## 1. Database

- [x] 1.1 Migration: copy columns, stale-copy and keep-date triggers, copies in the `web_*` functions; verify with a new migration check
- [x] 1.2 Apply it to the hosted project; verify the functions answer with the new fields

## 2. Admin and script

- [x] 2.1 Store and remove copies when an emcee or event is saved or deleted; verify with unit tests
- [x] 2.2 Add the backfill script to `tools`; run it for pictures in our bucket and verify copy sizes and unchanged `updated_at`

## 3. Website

- [x] 3.1 Use face and card copies with fallback, `srcset` on emcee and venue pages, one eager face on battle pages; verify with unit tests
- [x] 3.2 Update the CLAUDE.md files and changelogs; verify root tests, typecheck and lint pass
- [x] 3.3 Measure picture weight on a production build of `/events`, `/tournaments` and a battle page and record it here

Measured on 2026-12-25 on a production build after filling in the 200 pictures in our bucket (every picture on the page, scrolled or not):

| Page | Before | After | Still hotlinked |
| --- | --- | --- | --- |
| `/events` posters | 2.4 MB | 574 KB | none |
| `/tournaments` portraits | 1.96 MB | 1.86 MB | 10 files, 1.85 MB |
| Loonie/Abra battle faces | 376 KB, 4 preloaded | 376 KB, 1 preloaded | all 4 |

Stored faces are at most 5.5 KB on these pages. The 10 hotlinked champion portraits encode to 32 KB as faces, so `/tournaments` would load about 42 KB of portraits once the owner allows `run external`.
