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
- One module per topic (`youtube`, `time`, `battle`, `numbers`, `text`,
  `random`, `query`), each tested by a `*.test.ts`
  of the same name in `src/__tests__/` (they import from `../index`).
- No comments, single quotes, semicolons, printWidth 100.
- Changing a helper changes both apps: run the root `npm run typecheck` and
  `npm run test`, not just this package's.

## Commands

```bash
npm run test -w @battlerapph/utils       # vitest
npm run typecheck -w @battlerapph/utils  # source without DOM, then tests
```
