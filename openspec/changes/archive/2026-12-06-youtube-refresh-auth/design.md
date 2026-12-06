# Design

## Context

See proposal.md for why. The `youtube` function runs with `verify_jwt = false` (the gateway does not check the token), so it does every auth check itself through `_shared/http.ts` (`callerId`, `requireRole`). The one-off backfill tool (`tools/src/backfill-video-details.mjs`) currently calls `refresh` with the anon key and holds the project's secret key, which it already uses for direct table writes.

## Goals / Non-Goals

**Goals:** an anonymous `refresh` returns 401 before it touches the database or YouTube. `stats` returns correct totals for any accepted batch.

**Non-Goals:** per-IP rate limiting (no anonymous callers remain). Wiring `refresh` into the website.

## Decisions

- **Admins or the secret key, not "any signed-in user".** Every real caller is an admin or the backfill tool. Letting any signed-in fan refresh would bring back the same quota exposure behind a free sign-up.
- **How the secret key is recognised.** The function env's `SUPABASE_SERVICE_ROLE_KEY` may be the legacy JWT while the tool holds an `sb_secret_…` key, so comparing strings is unreliable. Only after the token fails as a user session, the function makes one `auth.admin.listUsers({ perPage: 1 })` call with the token as the API key. Only a secret/service key succeeds. Alternative considered: have the tool sign in as an admin. That needs admin credentials in `tools/.env`, which is more secret material for a one-off script.
- **Order of checks:** auth runs before anything else in `refresh`, so an unauthenticated call never writes `youtube_stats_updated_at`.
- **`stats` chunks and caps.** Ids are deduplicated, split into groups of 50 (YouTube's limit), fetched one after another and summed. A failed chunk counts as zero, the same as today's whole-call failure. Inputs over 100 links get 400, so one admin request costs at most 2 quota units. Admin forms send a battle's own links, which is a handful.
- **Testability.** The video-id parsing, chunking and summing move into `functions/youtube/videos.ts`. It has no imports, and the fetch function is passed in. Node 24 can import it directly (type stripping), so `tools` runs a `node --test` file against it as part of `npm run test`. There is no Deno in CI.

## Risks / Trade-offs

- [The secret-key probe adds one Auth round trip for non-user tokens] → it only runs on `refresh` when the token is not a user session, and that path is the backfill tool.
- [The function is not deployed yet, so live verification depends on deploying] → deploy with the Supabase CLI and curl it anonymously. If the CLI cannot authenticate, report that.
