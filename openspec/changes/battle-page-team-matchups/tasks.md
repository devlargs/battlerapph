# Tasks

## 1. Battle page

- [ ] 1.1 In `BattleDetail.tsx`, derive a two-emcee flag and use it for the heading and transcript title (battle name otherwise). Verify: typecheck passes and a 2v2 heading shows the battle name.
- [ ] 1.2 Show Head to head only for two emcees; otherwise show an "Emcees" section with every emcee's card. Verify: a 2v2 page lists all four cards with no "vs".
- [ ] 1.3 Show the community vote and the scorecard corner picks and verdict only for two emcees. Verify: a 2v2 page shows neither; a 1v1 page is unchanged.

## 2. Cards and SEO

- [ ] 2.1 `homeEmceeMatchup` and the event page's `formatEmceeMatchup`: "A vs B" for two emcees, otherwise all aliases joined by " · "; add a data-package test. Verify: `npm run test -w @battlerapph/data`.
- [ ] 2.2 `matchupSuffix` adds the match-up only for two emcees; add a test. Verify: `npm run test -w webapp`.

## 3. Finish

- [ ] 3.1 Add a web CHANGELOG line, then run root `npm run test` and `npm run typecheck`.
