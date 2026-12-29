# CLAUDE.md

`@battlerapph/utils`: helpers shared by the website (`apps/web`), the admin
console (`apps/admin`) and the planned mobile app. The contract is
`openspec/specs/shared-utils/spec.md`.

## Rules

- Platform-neutral only: no React, no DOM (`window`, `document`,
  `localStorage`), no Node APIs, no `process.env`/`import.meta.env`, no
  third-party runtime dependencies. `tsconfig.json` has no DOM lib, and
  `src/__tests__/platform-neutral.test.ts` fails on non-relative imports or those
  globals.
- No build step: `main`/`types`/`exports` point at `src/index.ts`, and each
  app's bundler compiles it. Every module is re-exported from `src/index.ts`;
  apps import from `@battlerapph/utils` only, never deep paths.
- One module per topic (`account`, `youtube`, `time`, `battle`, `bracket`, `maps`, `numbers`, `text`,
  `random`, `query`, `round`), each tested by a `*.test.ts`
  of the same name in `src/__tests__/` (they import from `../index`).
- No comments, single quotes, semicolons, printWidth 100.
- Changing a helper changes both apps: run the root `npm run typecheck` and
  `npm run test`, not just this package's.

## Commands

```bash
npm run test -w @battlerapph/utils       # vitest
npm run typecheck -w @battlerapph/utils  # source without DOM, then tests
```

## Battle rounds

`round.ts` reserves round numbers for the named sections of a battle: Intro 0,
Judging 1000, Results 1001. They are stored in the same integer columns as
rounds 1–99, so sorting by number gives the running order. Print a round with
`battleRoundName` / `battleRoundShortName`, never `Round ${n}`, and skip sections with
`isNumberedRound` where only real rounds count.

## Tournament brackets

`bracket.ts` holds the single-elimination rules every app draws from: sides
of a match (opening round stored, later ones the winner of the feeding match
`2p-1`/`2p`), round names, champion, locks, battle-result checks, and the
two-sided layout (`bracketColumns`, `bracketHalf`: the first half of each
round on the left, the second half on the right, the final in the centre).
They mirror the SQL in `supabase/supabase/migrations/20261218000800_tournaments.sql`.
