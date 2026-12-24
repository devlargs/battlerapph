# Tasks

## 1. Database

- [x] 1.1 Add the migration (map link column, data fixes, stats and lineups functions), checks and a changelog line; verify the migration replay passes
- [x] 1.2 Apply it to the hosted project; verify the stats against direct counts for one venue

## 2. Shared code

- [x] 2.1 Map embed helpers in `packages/utils`; verify with tests
- [x] 2.2 Venue stats and lineups in `packages/data`; verify typecheck passes in web, admin and mobile

## 3. Admin

- [x] 3.1 Add the map link field and refuse a share link as an embed; verify with tests

## 4. Website

- [x] 4.1 Structured data (`EventVenue`, `hasMap`, `geo`, event end dates and performers); verify with tests
- [x] 4.2 Summary, map frame and "Open in Google Maps"; verify a production build at phone and desktop widths with no policy violations

## 5. Finish

- [x] 5.1 Update CLAUDE.md files and changelogs; verify root tests and typecheck pass
