# Tasks

## 1. Tour logic

- [ ] 1.1 Add the steps and the card placement helper in `lib/`; verify with unit tests of each side, the docked fallback and the team battle wording
- [ ] 1.2 Add the hook that decides whether the tour opens and stores each kind of dismissal; verify with tests of first visit, skip, never again, line anchor and blocked storage

## 2. Tour on the page

- [ ] 2.1 Add the tour component, loaded on demand, and mark the four parts of the battle page; verify with a component test of the order, a missing part and the last step
- [ ] 2.2 Check it in a browser at 320, 375, 768 and 1440 px, in both themes
- [ ] 2.3 Update `apps/web/CLAUDE.md` and add the line to `apps/web/CHANGELOG.md`

## 3. Whole-repo checks

- [ ] 3.1 Run `npm run test` and `npm run typecheck` from the root; both pass
