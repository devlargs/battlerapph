# Design

## Context

See `proposal.md` for why. What shapes the approach, checked on the hosted
project and in the code on 2026-12-25:

- **Reads go browser → Supabase.** Web and app call the Data API with the
  public key. Our server only sees the first page of a visit; every later
  read, and every request a script makes, goes to Supabase, where we can
  neither count nor limit it.
- **What the public key reads today.** 21 content tables and the
  `battle_records` view are selectable by `anon` (RLS `using (true)`). 98 of
  120 `public` functions are executable by `anon`. `web_search_battles`
  pages the 1,393 battles 100 at a time, `web_sitemap_page` returns up to
  10,000 addresses in one answer, and `web_battle_detail` returns one full
  transcript per call (1,385 battles, 538,950 lines). Lyric columns and
  `battle_lines` are already closed (issue #12). GraphQL is off, the
  `images` bucket cannot be listed, nothing is published to Realtime.
- **Public clients never read tables.** `@battlerapph/data` reads content
  only through `callRpc` (35 `web_*` functions plus `public_profiles`).
  Its direct table use is the caller's own rows: `profiles`,
  `line_annotations`, `battle_reviews`, `feedbacks`. Only
  `web_my_feedback` and `web_my_battle_review` depend on who is asking. The
  admin console reads tables as a signed-in admin and calls no `web_*`.
- **Most `web_*` functions are `security invoker`** (51 of 62): they read
  tables as the caller. The 11 `security definer` ones are the lyric and
  review readers.
- **One Supabase project** serves staging, production (in maintenance) and
  TestFlight builds. A revoke takes effect for all of them at once.
- **The site runs on Railway with nothing in front** (`server:
  railway-hikari`, edge `sin1`), one instance per service. Railway gives the
  client address in `X-Real-IP`, offers manual edge rules (block or
  challenge an address) and an "Under Attack Mode", but no rate limiting.
- **Search is the site's growth channel** (the `seo-and-sitemap` spec is the
  largest in the repo). Server HTML, sitemaps and structured data must stay.
- **The repo is public.** Limits, lists and mechanisms written here are
  readable by anyone. They are a cost to the copier, not a secret.
- **No third-party additions without permission**, and new settings are
  costly: this design needs one required secret.

## Goals / Non-Goals

**Goals:**

- No way to read the archive that does not pass our server.
- The site key, if it leaks, opens archive reads and nothing else, and can
  be replaced in a minute.
- A full copy costs days and thousands of requests that stand out in the
  log, instead of a handful of calls. Readers and search crawlers notice
  nothing.
- Every rule is checked: database privileges in the migration replay, limits
  in unit tests, the public API by a live probe.

**Non-Goals:**

- Making copying impossible. A patient copier with many addresses and a real
  browser can still read every public page. Only commercial bot management
  narrows that, and it needs permission (see Decision 14).
- Blocking copy and paste, right-click, text selection or "view source".
  They stop no script and hurt readers, screen readers and search.
- Removing sitemaps, structured data or server HTML. They are what search
  needs; the limits apply to them instead.
- Hotlink protection for pictures, watermarking or planted fake records.
- Limiting the admin console, sign-in or the write paths (`submit`,
  annotations, reviews already have their own limits).

## Decisions

### 1. What each kind of copier meets

| Copier | Today | After |
| --- | --- | --- |
| Developer with the public key from the page | whole archive from the Data API, unlimited | permission error |
| Another site or app built on our data service | works, each of its users calls Supabase from their own address | database refuses; read address refuses other origins and limits per visit and address |
| Script fetching pages or the read address from one address | unlimited | at most 600 transcripts a day, refusals logged |
| Crawler for AI training or data sets | invited by `robots.txt` | disallowed, refused with 403 |
| Script posing as Googlebot | unlimited | 403 once DNS disproves it |
| Many addresses, real browsers, slow | unlimited | still possible; visible in the log; forbidden by the terms |

### 2. The database is closed by privilege, around a `site_reader` role

A new role `site_reader` (no login) holds exactly what the site needs:
`select` on the content tables (on `battles` the same non-lyric columns
`anon` has today) and on `battle_records`, a `to site_reader using (true)`
policy on each, and `execute` on the archive functions and the helpers they
call. It has no write privilege and no access to `contacts`, `feedbacks`,
`profiles`, `battle_reviews` or the lyric tables; the definer functions
keep serving lyrics, reviews and bylines.

Closing, in a second migration:

- Content tables: the `public read` policies are replaced by `site read`
  (above) and `admin read` (`to authenticated using ((select
  public.is_admin()))`). `line_annotations` also lets the author read their
  own rows, which the insert's `returning` needs. `anon` loses every table
  privilege except `select` on `site_settings`.
- Functions: `execute` is revoked from `public`, `anon` and `authenticated`
  on every archive function, then granted back only where a public caller
  needs it: the role helpers used inside policies, own-data functions
  (`web_my_feedback`, `web_my_battle_review`, `withdraw_feedback`), the
  admin functions that check the role themselves, and the pure helpers that
  column defaults and triggers call as the writing user (`prefixed_id`,
  `slugify`, `utf16_length`, …). `emcee_records` stays executable by
  `authenticated` for the console: it is `security invoker`, so a plain user
  gets nothing from it once the tables are closed.
- `web_my_feedback` becomes `security definer`. It is invoker today and
  joins the content tables for each item's target name, which a plain user
  can no longer read. It already filters on `auth.uid()`.
- Default privileges in `public` stop granting `execute` on new functions to
  `public`, `anon` and `authenticated`, and table privileges to `anon`.
- A replay check (`public-api-surface.mjs`) holds the allow-list per role
  and fails, naming the object, when `anon` or `authenticated` can select a
  table or execute a function that is not on it. Functions returning
  `trigger` are ignored: they cannot be called through the API.

Why a role and privileges, not checks inside the functions: it needs no
function body rewritten (62 functions), works the same for invoker and
definer functions, and fails closed. If anything about the key breaks, the
site gets permission errors; it never falls open.

Alternatives: keep tables open and limit in the database with a pre-request
counter. Rejected: PostgREST runs `GET` and `stable` functions in read-only
transactions, so a counter cannot be written; refusing still costs the
database a transaction per request; and it does nothing against another app
whose users each call from their own address.

### 3. The site key becomes the role in a pre-request function

The server sends the public key as today plus an `x-site-key` header. The
Data API's pre-request hook switches the transaction to `site_reader` when
the header matches:

```sql
create table private.site_keys (key_hash text primary key, label text not null,
                                created_at timestamptz not null default now());

create function private.is_site_request() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.site_keys k
    where k.key_hash = encode(sha256(convert_to(coalesce(
      current_setting('request.headers', true)::json ->> 'x-site-key', ''), 'utf8')), 'hex'))
$$;

create function private.pre_request() returns void language plpgsql as $$
begin
  if private.is_site_request() then
    perform set_config('role', 'site_reader', true);
  end if;
end $$;

grant site_reader to authenticator;
alter role authenticator set pgrst.db_pre_request = 'private.pre_request';
notify pgrst, 'reload config';
```

- `private` is not an exposed schema; the API roles get `usage` on it and
  `execute` on these two functions only.
- `pre_request` is `security invoker` with no `set` clause on purpose:
  Postgres refuses to change `role` inside a definer function, and a
  function-level `set` would undo the change on return. `set role` is
  allowed because the session user (`authenticator`) is a member of
  `site_reader`, whatever the current role is.
- The key is 32 random bytes, generated at apply time, kept in Railway and
  in the private env repo. Only its SHA-256 is in the database, inserted by
  hand (not in a migration: the repo is public). Two rows may exist during a
  swap; deleting a row kills that key at once.
- The transaction keeps `anon`'s 3-second statement timeout, as today.
- `public.site_key_accepted()` returns `current_user = 'site_reader'`. The
  server calls it once at start and logs loudly on `false`; the smoke check
  and the live probe use it too.
- The hook runs for every Data API request, the console's included. Without
  the header it is one settings read and one empty hash lookup.

The docs describe the hook as the place to "modify settings or raise an
exception" but do not show a role switch, so **task 1 proves it on the
hosted project before anything depends on it**. The replay simulates the
hook (`set role anon`, set `request.headers`, call it, read `current_user`).

Alternatives considered:

- *The project's secret key on the web server.* Simplest, and rejected: it
  is `service_role`, bypasses RLS, and would put full read, write and delete
  of every table, plus all account data, on the one public-facing server.
- *A JWT with a custom `role` claim.* The documented way to enter a custom
  role, and the fallback if the hook cannot switch roles. Not first choice:
  minting needs the project's JWT secret, which the database does not expose
  (checked), so the owner would have to do it by hand; and the token dies
  when the owner rotates keys at go-live.
- *A hook that only raises without the header.* Rejected: it fails open if
  the hook setting is ever lost.

### 4. One read address on the web server

`POST /api/read/<name>` (`routes/api/read.$name.ts`, a server handler like
`robots.txt`). It checks, in order: method (405), the origin rule (403),
that `<name>` is on the archive read list (404, recorded as a probe), that
the body is a JSON object of at most 4 KB (400). Then it calls the same
`callRpc` the loaders use, on the server client, and returns the result with
`cache-control: no-store` and `x-robots-tag: noindex`. A `DataError` becomes
400 with `{ "error": message }`; anything else 500 with a fixed message.

- Server rendering does not use it: loaders keep calling Supabase directly
  with the site key. Only the browser and the app go through the address.
- It is a plain route, not a TanStack server function, because the app must
  call it too and the path must stay stable for old app builds.
- POST with a JSON body mirrors `callRpc(fn, args)` exactly, so the data
  layer changes in one place. No answer is cached by a proxy. A server-side
  cache for hot reads is a later optimisation, not part of this.
- Maintenance mode needs no special case: the address is not exempt, so the
  request middleware answers 503, and the reader maps that to a message.
- `robots.txt` does not name `/api/`: Google's renderer may need a read to
  draw a page (reviews load in the browser), and the answers carry
  `noindex`.
- Origin rule: refuse when `Origin` is present and not the site's origin,
  or `Sec-Fetch-Site` is `cross-site`. No CORS headers are sent, so another
  site's page could not read the answer anyway; the 403 saves the work.

Cost: a browser read goes Philippines → Singapore → Sydney instead of
Philippines → Sydney. Not measured yet. The extra hop is short and the
server holds warm connections, so the two should be close; a task times
both on staging before the closing. Signed-out visitors no longer download
`supabase-js` to browse.

### 5. Data layer: one list, one optional reader

- `packages/data/src/archive-reads.ts` exports `ARCHIVE_READS` (the names)
  and `OWN_DATA_CALLS`. A test scans `src/queries` for `callRpc('…')` names
  and fails on one in neither list. The read address imports `ARCHIVE_READS`,
  so the site and the app cannot drift. Sitemap and guide reads are on
  neither list: they are called only by the server.
- `configureData({ getClient, readArchive? })`. `callRpc(fn, args)` uses
  `readArchive` when it is supplied and `fn` is an archive read, otherwise
  the client. The website supplies it only in the browser; the app always.
- `createSiteArchiveReader({ baseUrl, fetch, getVisit? })` builds the reader.
  It takes `fetch` as an argument, so the package stays platform-neutral.
  429 → `TOO_MANY_REQUESTS_MESSAGE`, 503 → `MAINTENANCE_MESSAGE`, otherwise
  the body's `error`. Queries must not retry a 429 at once: the shared
  query defaults stop retrying on that message.

### 6. Limits run in a global server middleware, in memory

`src/server/access-limits.ts`, registered **first** in `handlers` in
`vite.config.ts`. Nitro runs global middleware before the page cache (as
`compression.ts` relies on), so cached pages are counted and a refusal is
never stored. Static files are served before any middleware, so they are
never counted. The decision logic is pure and lives in `src/lib/access/`
(classify the request, the counters, the budgets, crawler identity) with an
injected clock and resolver, which is where the tests go.

- Counters are sliding windows approximated from two fixed buckets (current
  and previous, weighted), constant memory per key and window.
- Keys are `visit:<id>` and `addr:<address>`. Idle keys are swept every
  minute; a hard cap of 200,000 keys drops the oldest first.
- State is per process. With one instance per service that is the whole
  truth; with replicas each would count separately, so adding replicas means
  revisiting this (noted in the web `CLAUDE.md`).

Why not in the database: see Decision 2. Why not a shared store such as
Redis: a new service and setting, for a site that runs one instance.

### 7. Visits

A visit is a random id the server remembers (`Map<id, { address, issued }>`).
Nothing is signed: an id is valid only while the server knows it, so there
is no secret to manage and a restart simply forgets them.

- `POST /api/visit` answers 204 when the request already carries a known
  visit, otherwise creates one: `Set-Cookie: brph_visit=<id>; HttpOnly;
  Secure; SameSite=Lax; Path=/; Max-Age=86400` and `{ "visit": id }`.
- The browser asks once per full page load, after `load` when idle, the way
  the analytics script waits. Scripts cannot read the cookie, so it always
  asks; a known visit costs nothing.
- The cookie is never set on a page response. Pages are served from a shared
  cache with `s-maxage`, and a cookie there could be stored by a proxy.
- The app keeps the id in memory and sends `x-visit`. An id the server does
  not know is never an error: the request is served as one without a visit,
  the answer carries `x-visit: unknown`, and the reader then asks for a new
  one.
- A client that never runs our script (curl, most scrapers) never has a
  visit and lives on the small shared budget of its address.

### 8. Budgets, and why these numbers

| | per visit | per address, no visit | per address, everything |
| --- | --- | --- | --- |
| Transcripts | 30 / 10 min, 200 / day | 20 / 10 min, 300 / day | 600 / day |
| Pages | 120 / 10 min | 60 / 10 min | |
| Reads | 600 / 10 min | 60 / 10 min | |
| Lyric search reads | 200 / 10 min, 2,000 / day | (the 60 above) | |
| New visits | | | 30 / hour |

- A transcript is a `/battles/<slug>` page or a `web_battle_detail` read.
  The watch page's HTML carries no transcript; its read does.
- Lyric search reads are `web_search_verse_lines`, `web_quick_search_lines`
  and `web_omnisearch`. Without this budget, paging a common word through
  the search box would return the corpus 20 lines at a time.
- The per-visit numbers sit far above a reader: nobody watches 30 battles in
  10 minutes. The per-address numbers must tolerate carrier NAT, where
  hundreds of people in the Philippines share one address. That is why a
  visit, not the address, is the main unit, and why the address ceiling
  exists only for transcripts.
- The arithmetic the owner should know: 1,385 transcripts at 600 a day per
  address is two to three days from one address, faster with more. The
  limits buy time and a log entry, not a wall.
- All numbers are constants in one file, so tuning is one small change (and
  a spec change, since the spec names them).

### 9. The client's address

`x-real-ip`, which Railway's edge sets. Railway's docs do not say whether a
client-sent `X-Real-IP` is overwritten, so a task sends a forged one to
staging and compares the logged address; if it is not overwritten, the
middleware falls back to the connection's address. In `vite dev` there is no
header and the socket address is used. IPv6 is cut to its /64, as the
YouTube refresh limit already does.

### 10. Crawlers

- **Verified.** User agent claims Googlebot or Bingbot → reverse DNS of the
  address must end in the crawler's domain and resolve back to the address.
  For Google accept `.googlebot.com` and `.google.com` only. **Not**
  `.googleusercontent.com`: Google Cloud customers' machines resolve there.
  Bing's suffix (`.search.msn.com`) is to be confirmed against Bing's own
  page at apply time; the fetch for this plan failed.
- The check never delays a request. The first request from a claimed crawler
  is served under ordinary budgets while the lookup runs; results are cached
  per address (verified 24 h, impostor 24 h, lookup failed 10 min).
- **Impostor** refusals are keyed on (address, claimed crawler), so a real
  browser behind the same NAT is untouched.
- **Bulk crawlers**, one list in `src/lib/access/bulk-crawlers.ts`, used by
  both the refusal and `robots.txt`. Starting list: GPTBot, ClaudeBot,
  anthropic-ai, CCBot, Bytespider, meta-externalagent, cohere-ai,
  cohere-training-data-crawler, Diffbot, omgili, omgilibot, ImagesiftBot,
  DataForSeoBot, AhrefsBot, SemrushBot, MJ12bot, DotBot, BLEXBot; plus the
  robots-only tokens Google-Extended and Applebot-Extended. Deliberately
  absent: OAI-SearchBot, ChatGPT-User, Claude-User, Claude-SearchBot,
  PerplexityBot, Applebot, DuckDuckBot, and link preview fetchers.
- `robots.txt` (indexable build): `User-agent: *`, the content signal line,
  `Allow: /`; one group listing every bulk crawler with `Disallow: /`; the
  sitemap. A user agent is trivial to fake; the refusal catches crawlers
  that identify themselves and ignore the file, nothing more.

### 11. Records and the observe setting

One JSON line per refusal to stdout (Railway's log): `event`, `reason`
(which budget, `impostor`, `bulk_crawler`, `probe`), `enforced`, `address`,
`agent`, `path`. At most one line a minute per address and reason. A line
when a visit or address first uses half of a daily budget.

`ACCESS_LIMITS=observe` (server-only, optional) logs with `enforced: false`
and refuses nothing. Unset means enforce, so nothing has to be configured.
The suggested rollout is observe on staging for a few days, read the log,
then remove the setting.

The owner's manual levers need no code: a Railway edge rule blocks an
address or range named in the log, and Under Attack Mode challenges every
browser (it also turns the app's reads away, so it is for emergencies).

### 12. Mobile app

`EXPO_PUBLIC_SITE_URL` (default `https://battlerapph.com`) gives the reader
its base address; TestFlight builds point it at staging while production is
in maintenance. `configureAppData` supplies
`createSiteArchiveReader({ baseUrl, fetch, getVisit })` and asks for a visit
at start. The app keeps the Supabase client for sign-in and own data.

Anyone can imitate the app's requests, so the app's door is only as strong
as the budgets. Binding it to our binary needs App Attest and Play
Integrity, which are new services with their own settings: a later change,
with permission.

### 13. The rules in words

Terms: a new "Automated access and reuse" section (wording follows the
`legal-pages` delta). Privacy: the visit cookie and the record of refused
requests. Both get a new `lastUpdated`, which the sitemap sends.
`/llms.txt`: a short "Using the archive" paragraph in the guidance. These do
not stop a script. They make the rules citable, which matters when asking a
host or a platform to take a copy down.

### 14. Not in this change

Each of these is stronger than what is here and each needs the owner's
permission first:

- **Cloudflare in front of Railway** (free plan: bot detection, AI crawler
  blocking, rate rules at the edge). The most effective next step against
  copiers with many addresses. Moves DNS; changes how the client address
  arrives.
- **A challenge for suspicious visits** (reCAPTCHA is already in the stack
  for submissions; a reading challenge would be new behaviour).
- **App attestation** (Decision 12).
- **Planted marker records or invisible watermarks** to prove a copy came
  from us. An archive's value is that it is accurate; not worth it yet.

## Risks / Trade-offs

- [The hook cannot switch roles on the hosted project] → Task 1 proves it
  first, before any code depends on it. Fallback: the custom-role JWT of
  Decision 3, with the same role and privileges, so nothing else changes.
- [A real reader is refused: carrier NAT, an editor checking many battles]
  → Visits carry the budget, not the address; observe setting before
  enforcing; the half-budget log line shows who is close; numbers are one
  file.
- [A search crawler is limited and pages drop out of search] → Google and
  Bing are exempt once verified; before that they get the ordinary budgets,
  and 429 with `Retry-After` is the answer Google treats as "slow down", not
  "gone". Other search crawlers crawl politely within 60 pages per 10
  minutes.
- [Link previews fail during a viral share] → preview fetchers come from
  their own addresses and fetch each link once. Watch the log in observe
  mode; verify Facebook's fetcher like a search crawler if it shows up.
- [Closing the database breaks a live build] → The closing migration is
  written and pushed only after the new site is live and a new app build is
  out (Migration Plan). Old TestFlight builds stop showing data; accepted.
- [A plain user's write path reads a content table through an invoker
  function or trigger] → the replay runs every public write (annotation,
  review, profile, withdraw) as a plain user after closing; `web_my_feedback`
  is already known and fixed here.
- [The site key leaks] → it opens archive reads only. Delete its row, add a
  new one, set the new value on Railway.
- [The site key ends up in a client script] → read only in a server-only
  module, name without `VITE_`; a build check searches the public output and
  runs in `ci-staging.yml`.
- [The pre-request hook has a bug] → it would fail every Data API request,
  the console's included. It is four lines, covered by the replay, and
  proven live in task 1 before the closing.
- [Memory growth from counters] → swept, hard cap, constant size per key.
- [More work on Railway] → every browser read now passes the server. The
  page cache is unaffected. Watch CPU after deploy.
- [In-flight changes add `web_*` functions the old way] → the surface check
  fails their build until the function is listed and granted to the site
  reader; `supabase/CLAUDE.md` says how.

## Migration Plan

1. **Additive migration** (site reader role, grants, hook, `site_key_accepted`).
   Push. Nothing is revoked, nothing changes for any client.
2. Generate the key, insert its hash, set `SITE_READ_KEY` on `web-staging`
   and `web` (and in the env repo). Prove the role switch live.
3. Ship the data layer, the site (key, read address, limits, visit, rules)
   and the app reader. Commit; the owner pushes `staging`. From this deploy
   on, nothing the new builds do reads the archive with the public key.
4. **Gate.** Staging answers `POST /api/read/web_site_stats` with 200, and
   an app build with the reader is on TestFlight (or the owner accepts that
   older builds go blank).
5. **Closing migration.** Written only now, so no unrelated `supabase db
   push` can apply it early. Push, then run the live probe: the public key
   reads nothing, staging pages and the console still work.
6. Production needs `SITE_READ_KEY` before it leaves maintenance mode.

Rollback: before step 5, remove the middleware handler or set
`ACCESS_LIMITS=observe`; the database is untouched. After step 5, a
migration that grants the archive back to `anon` and `authenticated`
restores the old builds; the new builds work either way.

## Open Questions

- Do the budgets fit real traffic? Answered by the observe log on staging
  and after launch; changing a number changes no structure.
- Which other crawlers deserve verification (Applebot, DuckDuckBot,
  Facebook's preview fetcher)? Add when the log shows them being limited.
- Should list functions return smaller pages now that every read is counted
  (search returns up to 100 rows)? Worth a look once the log shows how the
  read address is used.
