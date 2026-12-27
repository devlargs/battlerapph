# Tasks

## 1. Local service

- [x] 1.1 Add `apps/admin/dev/generate-emcee-plugin.mjs` (`POST /__dev/generate-emcee`) sharing the request helpers with the verse plugin, and register it in `vite.config.mjs`; verify with an endpoint test using a stand-in `claude` (arguments, environment, refusals, failures)

## 2. Rules and saving

- [x] 2.1 Add `src/lib/generatedEmcee.ts`; verify with unit tests for the confidence limit, sources, profile links, "N/A" and entered values
- [x] 2.2 Add `src/api/generateEmcee.ts` and the store that runs emcees one at a time; verify with tests for saving, nothing found, a value entered meanwhile, order and failures

## 3. Console

- [x] 3.1 Add the row button to `EmceesTable`; verify with component tests for role, disabled, queued and generating
- [x] 3.2 Update `README.md`, `CLAUDE.md` and `CHANGELOG.md` in `apps/admin`

## 4. Integration

- [x] 4.1 Run a real generation through the endpoint; run the root typecheck and tests and the admin lint; build the admin and verify `dist` contains none of it
