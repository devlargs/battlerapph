# Proposal

## Why

The archive can be copied in bulk today, quickly and without leaving a trace
we can act on. The key that ships in every page and in the app reads the
database directly: checked on the hosted project on 2026-12-25, it lists
every emcee (440), event (191), venue (62), tournament and battle (1,393,
without lyric fields) as plain tables, and the site's own read functions
return every battle address in one answer and every transcript (1,385
battles, 538,950 lines) one battle at a time, at any speed. Nothing counts
those requests, because they go to Supabase and never pass a server of ours.
The pages themselves have no request limit either, and `robots.txt` invites
every crawler, including the ones that collect text to train AI models.

The site is still in maintenance mode and the app is only on TestFlight, so
this is the cheapest moment to change how reads work.

No public website can make copying impossible: whatever a browser can show,
a script can fetch. This change removes the bulk doors, makes every
remaining read pass a point we control, limits and records it there, and
states the rules in the places crawlers and courts read.

## What Changes

- **BREAKING** The database stops answering archive reads made with the
  public key. Content tables, the records view and every archive function
  answer only the site (with a key that never leaves its server) and admins.
  Signed-in visitors keep exactly what is theirs: their profile, their
  annotations, reviews and feedback. Site settings stay readable.
- The website's server reads the archive with that site key. The key unlocks
  archive reads only: no writes, no inbox, no profiles.
- **BREAKING** Browsers and the mobile app no longer ask Supabase for
  archive data. They ask the site, at one read address that offers only the
  listed archive reads, never the sitemap reads or anything unlisted, and
  that refuses requests coming from other websites. Older app builds stop
  showing archive data once the database is closed.
- Request budgets for pages and reads, per visit and per network address,
  strictest for transcripts and lyric search. Past a budget the answer is
  429 with `Retry-After`. Ordinary reading stays far below them.
- Google's and Bing's search crawlers are verified by DNS and never limited.
  A client that only claims to be one is refused.
- Crawlers that collect for AI training or for commercial data sets are
  refused, and `robots.txt` says so, along with a content signal: search
  yes, answering with a link yes, training no. Assistants that read a page
  to answer a question stay welcome, as `/llms.txt` already invites.
- Refusals are logged with the reason. An observe setting logs what would be
  refused without refusing, for tuning the budgets.
- The terms gain the rules for automated access and reuse; the privacy
  policy names the visit cookie and the record of refused requests; the
  guide for AI assistants says what use is allowed.
- New functions and tables are closed to the public key by default, and a
  check fails when one opens without being put on the list.

Decisions taken here that the owner may want to overrule before this is
applied (details in `design.md`):

1. AI-training and commercial data crawlers are refused; AI assistants that
   answer with a link are not.
2. Everything is first-party. No Cloudflare, no new CAPTCHA, no app
   attestation: each needs permission and is listed as a later step.
3. One new required setting on the web services (`SITE_READ_KEY`, a secret),
   one optional (`ACCESS_LIMITS`), and one for the app
   (`EXPO_PUBLIC_SITE_URL`).
4. Copy and paste, right-click and "view source" are not blocked: that stops
   no scraper and hurts readers and search.

## Capabilities

### New Capabilities

- `archive-read-access`: who can read archive data and through which door:
  the database closed to the public key, the site key, and the site's read
  address for browsers and the app.
- `access-limits`: how many pages and reads a visit or a network address may
  ask for, who is exempt, who is refused outright, and what is recorded.

### Modified Capabilities

- `content-permissions`: content is no longer readable by anyone through the
  database API, only by the site and by admins.
- `shared-data`: archive reads go through a reader the app supplies (the
  site's read address) instead of the Supabase client.
- `seo-and-sitemap`: `robots.txt` carries the content signal and refuses the
  listed bulk crawlers; the guide for AI assistants states the allowed use.
- `legal-pages`: the terms state the automated access rules; the privacy
  policy names the visit cookie and the record of refused requests.

## Impact

- `supabase`: two migrations (the site reader, then the closing), a
  pre-request function on the Data API, checks for both. The closing one is
  pushed only once the new site and app builds are live, because one
  Supabase project serves staging, production and TestFlight.
- `packages/data`: the list of archive reads, the optional archive reader in
  `configureData`, the reader that calls the site.
- `apps/web`: server client sends the site key, new `/api/read/<name>` and
  `/api/visit` addresses, a request-limit middleware ahead of the page
  cache, `robots.txt`, `/llms.txt`, terms and privacy text, a build check
  that the key is not in the shipped scripts.
- `apps/mobile`: reads through the site; needs the site's address.
- `apps/admin`: no change. It keeps reading tables as a signed-in admin.
- `tools`: 31 migration check files read the archive as the anonymous role
  today and move to the site reader; a new live probe of the public API.
- `.github/workflows`: `ci-staging.yml` runs the key check. The weekly
  keep-awake ping reads site settings, which stay open, so it is untouched.
- Docs that say "both apps call Supabase directly with the anon key" and
  "content is readable by anyone": root, web, data and supabase `CLAUDE.md`,
  and the context in `openspec/config.yaml`.
- In-flight changes that add archive functions (`stats-page`, `trivia-page`,
  `home-supporters`, `battle-community-votes`, `mobile-app-browse`) must add
  them to the archive read list and grant them to the site reader.
- No new third-party service or npm dependency. Railway does more work per
  visit (every browser read now passes it); Supabase does the same or less.
