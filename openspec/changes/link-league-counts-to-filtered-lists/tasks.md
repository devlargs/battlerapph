# Tasks

## 1. Data

- [ ] 1.1 Add the migration giving `web_search_emcees` a league, with a check that its total equals the league page's emcee count; apply it to the hosted project
- [ ] 1.2 Pass the league through the emcee query and query options in `packages/data`

## 2. Website

- [ ] 2.1 Read `league` on `/battles` and `/emcees`, including canonical address and `noindex`; verify with unit tests
- [ ] 2.2 Add the league dropdown to both lists and share it with `/events`
- [ ] 2.3 Link the league page's numbers to the filtered lists; verify with a component test
- [ ] 2.4 Add the changelog lines

## 3. Whole-repo checks

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass
- [ ] 3.2 Open the running site and check that each number matches its list, on phone and desktop widths
