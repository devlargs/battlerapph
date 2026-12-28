# Tasks

## 1. Data

- [x] 1.1 Add the migration giving `web_search_events` the `views_desc` sort and `totalViews`, with a migration check (order, parts, no views last, other sorts unchanged); apply it to the hosted project
- [x] 1.2 Add the sort, `totalViews` and the views total to `packages/data`, with a unit test

## 2. Website

- [x] 2.1 Accept `sort=views_desc` on `/events`, add "Most viewed" to the dropdown and show views on the cards under it; verify with tests
- [x] 2.2 Show the event's views on its page; verify with a component test
- [x] 2.3 Add the changelog lines and update the docs

## 3. Whole-repo checks

- [x] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass
- [x] 3.2 Open the running site and check the list and an event page on phone and desktop widths
