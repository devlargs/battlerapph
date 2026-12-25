# Tasks

Order matters: one Supabase project serves staging, production and
TestFlight. Groups 1 to 7 change nothing for builds that are already live.
Group 8 closes the database and runs only after its gate (8.1) passes.

## 1. Site reader in the database (additive)

- [ ] 1.1 Add `authenticator` to the role stubs in `tools/src/verify-migrations.mjs` and let `as()` run a block as the site (role `site_reader`); verify `npm run test -w battlerapph-tools` still passes
- [ ] 1.2 Add migration `<timestamp>_site_reader.sql` per design Decisions 2 and 3: role `site_reader` granted to `authenticator`; schema `private` with `site_keys`, `is_site_request()` and `pre_request()`; `public.site_key_accepted()`; `select` for `site_reader` on the content tables (on `battles` the same columns `anon` has) and on `battle_records`, with a `site read` policy on each; `execute` on every archive function and the helpers they call; the `pgrst.db_pre_request` setting and `notify pgrst`. Revoke nothing. Verify the replay applies it
- [ ] 1.3 Add `tools/src/migration-checks/site-reader.mjs`: the hook switches to `site_reader` with a registered key and stays `anon` with none or a wrong one; with two keys both work and a deleted key stops; as the site, every name in the archive read list returns data for seeded content; as the site, inserting a league is refused, `contacts`, `feedbacks`, `profiles` and `battle_reviews` return no rows or a permission error, lyric columns and `battle_lines` are refused, and `save_battle` and `admin_battle_texts` are refused. Verify `npm run test -w battlerapph-tools`
- [ ] 1.4 Push the migration (`npx supabase db push` from `supabase/`). Generate a 32-byte key, insert its SHA-256 into `private.site_keys` by hand (not in a migration), write the key to `apps/web/.env` as `SITE_READ_KEY`. Verify on the hosted project: `POST /rest/v1/rpc/site_key_accepted` with the public key answers `false` without the `x-site-key` header and `true` with it. **If it answers `false` with the header, stop: the hook cannot switch roles there. Report it and switch to the custom-role JWT in design Decision 3 before going on**
- [ ] 1.5 Set `SITE_READ_KEY` on Railway services `web-staging` and `web`; if Railway cannot be reached, tell the owner the value is in `apps/web/.env` and go on. Verify with the Railway variable list, or record that the owner must set it
- [ ] 1.6 Document in `supabase/CLAUDE.md` (security invariants: the site reader, the hook, how to swap a key, how a new archive function is granted) and add a line to `supabase/CHANGELOG.md`; verify the documented key swap against the replay check in 1.3

## 2. Shared data layer

- [ ] 2.1 Add `packages/data/src/archive-reads.ts` with `ARCHIVE_READS` and `OWN_DATA_CALLS`, exported from the index, and a test that scans `src/queries` for `callRpc` names and fails on one that is on neither list; verify `npm run test -w @battlerapph/data`
- [ ] 2.2 Extend `configureData` with an optional `readArchive` and route `callRpc` through it for archive reads only; tests with a fake reader and a fake client cover: archive read uses the reader, own-data call uses the client, no reader means the client, not configured still rejects without sending. Verify the tests pass
- [ ] 2.3 Add `createSiteArchiveReader({ baseUrl, fetch, getVisit })` and the messages `TOO_MANY_REQUESTS_MESSAGE` and `MAINTENANCE_MESSAGE`; tests with a fake `fetch` cover the request shape, the visit header, 429, 503, an error body, and the renewed visit after `x-visit: unknown`; `platform-neutral.test.ts` still passes
- [ ] 2.4 Stop the shared query defaults from retrying a call that failed with `TOO_MANY_REQUESTS_MESSAGE`; verify with a test that such a query runs once
- [ ] 2.5 Update `packages/data/CLAUDE.md` (the list, the reader, the rule that a new query's function goes on a list); verify `npm run typecheck -w @battlerapph/data`

## 3. Website: site key and read address

- [ ] 3.1 Read `SITE_READ_KEY` in a server-only module and send it as `x-site-key` on the server client only; at start call `site_key_accepted` once and log an error when it is `false` or the key is missing; add the name to `apps/web/.env.example`. Verify with `npm run dev` that a battle page still renders and the log is quiet
- [ ] 3.2 Add the pure request check in `src/lib/read-request.ts` (method, origin rule, name on the list, body is a JSON object of at most 4 KB) with unit tests for every refusal in the `archive-read-access` spec; verify `npm run test -w webapp`
- [ ] 3.3 Add `src/routes/api/read.$name.ts`: runs the check, calls `callRpc` on the server, answers with `no-store` and `x-robots-tag: noindex`, maps a data error to 400 with its message. Verify against a local production build: a battle read returns the battle, an unknown slug returns `null`, the sitemap read answers 404, GET answers 405, a request with another site's `Origin` answers 403
- [ ] 3.4 Supply the archive reader in the browser only (`configureWebData`), with the site's own origin as base address. Verify in a browser on a production build, signed out: moving between the home, a list, a battle and the search box sends no request to the Supabase host and never downloads the Supabase client, and signing in then loading "Your feedback" still works
- [ ] 3.5 Add `scripts/check-site-key.mjs` (`npm run check:site-key`): fails when the key's value or the name `SITE_READ_KEY` appears in `.output/public`; run it in `ci-staging.yml` after the build. Verify it passes on a real build and fails when the value is planted in a public file
- [ ] 3.6 Extend `scripts/smoke-routes.mjs` with the read address cases that need no database (404 unknown name, 405 GET, 403 cross-site, 400 oversized body) and 503 under `--maintenance`; verify `npm run smoke -w webapp` and `npm run smoke -w webapp -- --maintenance`
- [ ] 3.7 Update `apps/web/CLAUDE.md` (Architecture, Data sources, Environment, the read address) and add a plain-language line to `apps/web/CHANGELOG.md`; verify `npm run typecheck -w webapp`

## 4. Website: access limits

- [ ] 4.1 Add `src/lib/access/` pure modules: request classes (asset, exempt, page, transcript, read, lyric search, visit), the sliding-window counters with sweep and key cap, the budgets as constants, the client address with IPv6 /64, and one `decide()` that returns serve, refuse (status, reason, retry-after) or observe. Unit tests with an injected clock cover every budget scenario in the `access-limits` spec; verify `npm run test -w webapp`
- [ ] 4.2 Add crawler identity in `src/lib/access/`: the verified crawlers with their DNS suffixes (confirm Bing's from Bing's own documentation and record the source in the change), the bulk crawler list, and the reverse-then-forward check with its cache, taking the resolver as an argument. Tests with a fake resolver cover verified, impostor, lookup failure, the `googleusercontent.com` trap and "served while the check runs"; verify the tests pass
- [ ] 4.3 Add the visit store and `src/routes/api/visit.ts` (204 for a known visit, otherwise a new visit with the cookie and JSON, 429 past 30 new visits an hour per address); ask from the browser once per full page load after `load`. Verify on a production build that the first page response carries no `Set-Cookie`, the cookie arrives after load with `HttpOnly; Secure; SameSite=Lax`, and a second load creates no new visit
- [ ] 4.4 Add `src/server/access-limits.ts` and register it first in `handlers` in `vite.config.ts`: applies `decide()`, answers 429 or 403 with `Retry-After` and `no-store` (JSON under `/api/`, otherwise the notice), counts probes from the read address, writes the log lines, honours `ACCESS_LIMITS=observe`. Design the notice page with the `hallmark` skill, script-free like the maintenance notice and marked `noindex`. Verify `npm run typecheck -w webapp`
- [ ] 4.5 Verify on a local production build with a script: the 21st battle page without cookies in 10 minutes answers 429 with `Retry-After`; a refused page is not stored (the same address from a client with a visit gets the page); a page with `x-cache: HIT` still counts; scripts, styles, fonts and `/robots.txt` are never refused; GPTBot's user agent gets 403 on a page and 200 on `/robots.txt`; a Googlebot user agent from this machine turns to 403 once the check completes; with `ACCESS_LIMITS=observe` nothing is refused and the log says `enforced: false`
- [ ] 4.6 Update `apps/web/CLAUDE.md` (a "Request limits" section: where the numbers live, the middleware order, in-memory state and what replicas would mean, the observe setting, how to add a verified or bulk crawler) and add `ACCESS_LIMITS` to `.env.example`; add a line to `apps/web/CHANGELOG.md`

## 5. Mobile app

- [ ] 5.1 Add `EXPO_PUBLIC_SITE_URL` to `src/data/env.ts` (default `https://battlerapph.com`) and `.env.example`; verify with a jest test for the default and an override
- [ ] 5.2 Make `configureAppData` supply `createSiteArchiveReader` with the app's `fetch`, ask for a visit at start and keep it in memory; jest tests with a fake `fetch` cover a read going to the site address with the visit header and the Supabase client staying unused for archive reads. Verify `npm run test`, `npm run typecheck` and `npm run lint` in `apps/mobile`
- [ ] 5.3 Run the app in the simulator against a local production build of the site; verify the home, a battle, an emcee and search load, and that the site's log shows the reads arriving with a visit

## 6. The rules in words

- [ ] 6.1 Build `robots.txt` from the bulk crawler list: the content signal line, the bulk crawler group with `Disallow: /`, no path under `/api/`; extend the robots tests for the indexable and non-indexable builds; verify `npm run test -w webapp`
- [ ] 6.2 Add the "Using the archive" guidance to `lib/seo/llms.ts` (allowed use, no bulk copying, 429 and `Retry-After`, link to `/terms`) with a test; verify the smoke check for `/llms.txt` still passes
- [ ] 6.3 Add the "Automated access and reuse" section to the terms and the visit cookie and refused-request record to the privacy policy in `constants/legal.ts`, with new `lastUpdated` dates; verify both pages render it and `/sitemaps/pages.xml` gives the new dates
- [ ] 6.4 Add lines to `apps/web/CHANGELOG.md` for the rules a visitor can read; verify the release workflow's prefix format is kept

## 7. Before the closing

- [ ] 7.1 Run `npm run typecheck`, `npm run test`, `npm run lint` and `npm run build` from the root, then `npm run check:entry-size -w webapp` and `npm run check:site-key -w webapp`; all pass
- [ ] 7.2 Commit to `staging` (the owner pushes). Record in the change what the owner must do before group 8: push `staging`, confirm `SITE_READ_KEY` on both web services, ship an app build with the reader

## 8. Close the database (only after the gate)

- [ ] 8.1 Gate: the deployed staging site answers `POST /api/read/web_site_stats` with 200 and its log shows the site key accepted; an app build with the reader is on TestFlight or the owner has accepted that older builds go blank. **If the gate fails, stop here and report; do not create the closing migration**, because any later `supabase db push` would apply it
- [ ] 8.2 On staging, send requests with a forged `X-Real-IP` and compare the logged address; if the forged value is logged, switch the middleware to the connection's address and re-verify. Time one battle read through the read address and one straight to Supabase from the same machine and record both in the change
- [ ] 8.3 Add migration `<timestamp>_close_public_reads.sql` per design Decision 2: replace the `public read` policies with `admin read` (and own rows on `line_annotations`), revoke `anon`'s table privileges except `select` on `site_settings`, revoke `execute` on archive functions from `public`, `anon` and `authenticated` and grant back the allow-list, make `web_my_feedback` `security definer`, close the default privileges. Verify the replay applies it
- [ ] 8.4 Add `tools/src/migration-checks/public-api-surface.mjs` with the allow-list per role (fails, naming the object, when `anon` or `authenticated` can select a table or execute a non-trigger function off the list) and the scenarios of the `content-permissions` and `archive-read-access` deltas; move the archive reads in the 31 existing check files from the anonymous role to the site; add checks that a plain user can still add, edit and delete an annotation, post and edit a review, update their profile, list their feedback with target names and withdraw one. Verify `npm run test`
- [ ] 8.5 Push the migration. Add `tools/src/probe-public-api.mjs` (`npm run probe:public-api -w battlerapph-tools`) that uses the public key against the hosted project and fails if any content table returns rows or any archive function answers; verify it passes, and that the weekly keep-awake request (`site_settings`) still answers 200
- [ ] 8.6 Verify the live clients: staging home, a list, a battle with its transcript, search and "Your feedback" for a signed-in plain user; the admin console's battles list and verse editor; the app's home and a battle
- [ ] 8.7 Update the docs that describe the old model: root `CLAUDE.md`, `supabase/CLAUDE.md`, `apps/web/CLAUDE.md`, `packages/data/CLAUDE.md` and the context in `openspec/config.yaml` ("both apps call Supabase directly with the anon key", "content is readable by anyone"); add a line to `supabase/CHANGELOG.md`. Verify `openspec validate prevent-data-scraping` and the root `npm run typecheck` and `npm run test`

## Workflow follow-up

- Archive the change once group 8 is done and verified.
- Keep `ACCESS_LIMITS=observe` on `web-staging` for a few days, read the
  log, adjust the budgets if real visitors come close, then remove the
  setting.
- Set `SITE_READ_KEY` on production `web` before it leaves maintenance mode.
- When the owner rotates the project's keys at go-live, the site key is not
  affected; swap it only if it may have leaked.
- Decide, separately, on the steps listed in design Decision 14 (Cloudflare,
  a reading challenge, app attestation). Each needs permission.
