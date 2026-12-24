# Tasks

## 1. Database

- [ ] 1.1 Migration: copy columns, stale-copy and keep-date triggers, copies in the `web_*` functions; verify with a new migration check
- [ ] 1.2 Apply it to the hosted project; verify the functions answer with the new fields

## 2. Admin and script

- [ ] 2.1 Store and remove copies when an emcee or event is saved or deleted; verify with unit tests
- [ ] 2.2 Add the backfill script to `tools`; run it for pictures in our bucket and verify copy sizes and unchanged `updated_at`

## 3. Website

- [ ] 3.1 Use face and card copies with fallback, `srcset` on emcee and venue pages, one eager face on battle pages; verify with unit tests
- [ ] 3.2 Update the CLAUDE.md files and changelogs; verify root tests, typecheck and lint pass
- [ ] 3.3 Measure picture weight on a production build of `/events`, `/tournaments` and a battle page and record it here
