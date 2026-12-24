# Tasks

## 1. Database

- [x] 1.1 Add the picture filter to `web_search_emcees` in a new migration, with a changelog line; verify with a migration check that emcees without a picture are skipped, the next one fills the page and calls without the argument are unchanged
- [x] 1.2 Apply the migration to the hosted project; verify an anonymous call returns 16 emcees that all have pictures

## 2. Data layer

- [x] 2.1 Accept limits for the battle and event searches in the query keys, and add a light list of the most viewed emcees with pictures; verify with a unit test of the arguments sent and the keys

## 3. Home page

- [x] 3.1 Start the six queries together with exact limits shared by loader and component; verify with a route test that holds the featured battle back, and one that fails it
- [x] 3.2 Preload Barlow Condensed 800 on the home route and update `apps/web/CLAUDE.md`; verify the link in the route's head
- [x] 3.3 Add the website changelog line; verify it reads plainly

## 4. Integration

- [x] 4.1 Run root tests and typecheck, then a production build against the hosted database; verify the embedded data is under 35 KB, the font link is present, and the browser makes no repeat request for the lists
