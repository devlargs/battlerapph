# Tasks

## 1. Stats batching

- [x] 1.1 Move `videoId`, chunking and the summing `statsFor` into `supabase/supabase/functions/youtube/videos.ts` (no imports, fetch passed in); verify with a `node --test` file in `tools/src/function-checks/` that fails on the old one-call behavior (60 ids → two calls, totals summed)
- [x] 1.2 Cap `videoUrls` at 100 in the `stats` action (400 beyond); verify the test covers the cap helper
- [x] 1.3 Run the node test from `npm run test` (tools `test` script); verify `npm run test` runs it

## 2. Refresh auth

- [x] 2.1 Add `isSecretKey` / `requireAdminOrSecretKey` to `_shared/http.ts` and require it first in `refresh`; verify by typechecking the function and by an anon curl returning 401 once deployed
- [x] 2.2 Switch `tools/src/backfill-video-details.mjs` to send the secret key; verify by reading the request it builds
- [x] 2.3 Update the `youtube` row in `supabase/CLAUDE.md`, the function header comment and `supabase/CHANGELOG.md`

## 3. Verification

- [x] 3.1 `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build` pass
- [x] 3.2 Deploy the `youtube` function; anon `refresh` → 401, anon `stats` → 401

## Workflow follow-up

- Archive the change and commit to `staging` with "fixes #18".
