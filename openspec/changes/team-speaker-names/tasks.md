# Tasks

## 1. Speaker matching

- [ ] 1.1 In `packages/data`, build the voices list (sides and emcees) when mapping lyrics, match speakers by key and guess only placeholders. Verify: tests for a 2v2 with sides, member order, one side set, named host and "Johndelo" pass
- [ ] 1.2 In `apps/web/src/lib/battle-view.ts`, stop falling back to the first emcee for an unknown speaker

## 2. Verification

- [ ] 2.1 Compare old and new speaker names over every live transcript; only wrong guesses change
- [ ] 2.2 Add a line to `apps/web/CHANGELOG.md`; `npm run test` and `npm run typecheck` pass
