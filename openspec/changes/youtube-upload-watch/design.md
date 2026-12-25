# Design

## Context

- There is no backend server. Scheduled work already runs as GitHub Actions
  (`keep-supabase-awake.yml`, repo secrets `SUPABASE_URL` and
  `SUPABASE_ANON_KEY`). `report-workflow-failures.yml` opens an issue when a
  listed workflow fails on `main`.
- YouTube serves every channel's latest 15 uploads as a public Atom feed:
  `https://www.youtube.com/feeds/videos.xml?channel_id=UCBdHwFIE4AJWSa3Wxdu7bAQ`
  (FlipTop, resolved from `@fliptopbattles`). It needs no key and has no
  quota. Each `<entry>` has `<yt:videoId>`, `<title>`, `<published>` and
  `<media:thumbnail url>`. Titles today look like "FlipTop - Zaito vs K-Ram"
  and "FlipTop - Shehyee vs Keelan @ Isabuhay 2026 Semifinals".
- `battles.youtube_id` is unique and set by trigger from
  `youtube_video_urls[1]`. A battle can carry more URLs in
  `youtube_video_urls`. Ids use `public.prefixed_id('<prefix>')`. Admin RLS
  uses `public.is_admin()`.
- The battle create drawer (`BattleFormDrawer`) is opened from a zustand store
  (`useBattle`: `setOpenDrawer`, `setDrawerType('create')`) with empty initial
  values.

## Goals / Non-Goals

**Goals:**
- No API key and no YouTube quota. The check is idempotent and safe to re-run.
- "Not yet added" is computed, not stored, so it can never go stale.
- Adding a channel later is a one-line change.

**Non-Goals:**
- Creating battles automatically. A title cannot reliably name the emcees,
  event or league, so an admin decides.
- Backfilling more than the feed's latest 15 videos.
- Watching channels other than FlipTop in this change.

## Decisions

### 1. The workflow runs a tools script with the secret key
`.github/workflows/watch-youtube-uploads.yml` runs on `cron: '17 * * * *'`
and `workflow_dispatch`, with `timeout-minutes: 5`. It does `npm ci
--workspace battlerapph-tools`, then `node tools/src/watch-youtube-uploads.mjs`
with `SUPABASE_URL` and a new secret, `SUPABASE_SECRET_KEY`.
- *Alternative:* an edge function on a schedule. That needs pg_cron/pg_net
  or a GitHub ping anyway, plus a hand-deployed function. The user asked
  for a GitHub Action, and a plain Node script is easy to run locally
  (`node --env-file=.env`).
- *Alternative:* a YouTube Data API `search`/`playlistItems` call. It costs
  quota and needs `YOUTUBE_API_KEY` in GitHub. The feed is enough for
  "recent uploads".
- Writes use the secret key, so they bypass RLS. Table policies give clients
  no insert at all.

### 2. Feed parsing and filtering are pure and tested
`tools/src/youtube-feed.mjs` exports `parseFeed(xml)`, which returns
`{ videoId, title, publishedAt, thumbnailUrl }[]` from a regex over
`<entry>` blocks, with XML entities (`&amp;`, `&quot;`, `&#39;`…) decoded.
It also exports `isBattleTitle(title)`, which uses `/(^|\s)vs\.?(?=\s|$)/i`.
A feed with no `<entry>` or no `<feed` root throws, so a broken page never
looks like "no uploads". `youtube-feed.test.mjs` uses a saved sample
feed. The tools package has no dependencies to spare, and the feed format
is fixed and flat, so no XML library is needed.

### 3. Upsert ignores duplicates
The script calls `upsert(rows, { onConflict: 'youtube_id', ignoreDuplicates:
true })`. A known upload is left untouched: its `first_seen_at` stays, and
so does `dismissed_at`. A fetch, parse or write error exits non-zero, which
fails the run so it gets reported.

### 4. Table and pending list
```sql
create table public.youtube_uploads (
  id text primary key default public.prefixed_id('ytu'),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  channel_id text not null,
  title text not null,
  published_at timestamptz not null,
  thumbnail_url text,
  first_seen_at timestamptz not null default now(),
  dismissed_at timestamptz,
  dismissed_by uuid references public.profiles (id) on delete set null
);
```
RLS allows admin select, and admin update of `dismissed_at`/`dismissed_by`
only (column-level `grant update (dismissed_at, dismissed_by)` to
authenticated, with a trigger stamping `dismissed_by` from `auth.uid()`).
There is no insert or delete policy. The pending list is a `security
invoker` view, `youtube_uploads_pending`. It holds the uploads where `not
exists` a battle with `b.youtube_id = u.youtube_id` or with a
`youtube_video_urls` element whose extracted id equals it. It reuses the same
extraction regex as the `battles` trigger, so a URL in any accepted form
matches. The view has a `dismissed` boolean so one query serves both switch
states. Battles are few thousand, so a per-row `exists` over the
`youtube_id` unique index plus an `unnest` is cheap.
- *Alternative:* a `battle_id` column filled when a battle is saved. That
  needs a trigger on battles and goes stale on edits or deletes. Computing it
  never does.

### 5. Admin page
`src/api/youtubeUploads.ts` holds `useYoutubeUploadsQuery({ dismissed })`,
`usePendingUploadCount()` (a `head: true, count: 'exact'` query, also used by
NavBar) and `useSetUploadDismissed()`. It invalidates both queries, and they
are also invalidated by the battle save's `invalidateBattles`.
`src/pages/YoutubeUploads/` holds a Mantine table (thumbnail, linked title,
published, found, actions) and the "Show dismissed" switch. Route
`/admin/new-uploads`, nav item "New Uploads" with `MdOutlineNewReleases`,
placed under Battles. The count goes in a Mantine `Badge` in the nav
`rightSection`.

### 6. Prefill the battle form
The `useBattle` store gets `createDefaults: { name?, youtubeVideoUrls? }` and
`openCreate(defaults)`. `BattleFormDrawer.getInitialValues` uses it for
`drawerType === 'create'`, and it is cleared on close. The name comes from
`battleNameFromTitle(title)` in `@battlerapph/utils`. It strips a leading
`^[^-–|]+?\s[-–]\s` channel prefix (only when "vs" remains), cuts at the
first `|` or ` @ `, and trims. "Add battle" can stay on New Uploads and open
the drawer there (the drawer is mounted by the page), so the admin returns
to the list after saving.

## Risks / Trade-offs

- [The feed only holds 15 uploads, so a burst of more than 15 between runs
  loses some] → It runs hourly, and FlipTop posts a few a week.
- [The feed sometimes returns 404/500 for a while] → The run fails, gets
  reported, and the next hour retries. Nothing is lost while the videos stay
  among the latest 15.
- [Titles with "vs" that are not battles (e.g. a recap)] → Dismiss.
- [Battles uploaded with a different title convention] → `isBattleTitle` is
  one tested function, easy to widen.
- [A new secret in GitHub with write access] → It is the same key class the
  owner already holds. It is only used by this workflow's step env.
- [Scheduled workflows pause after 60 days of no repo activity] → The repo
  is active. The failure report doesn't cover a paused schedule, which is
  noted in CLAUDE.md.

## Migration Plan

1. Push the migration (`supabase db push`, see `supabase/CLAUDE.md`).
2. Add the repo secret `SUPABASE_SECRET_KEY` (Settings → Secrets → Actions).
3. Merge. Run "Watch YouTube uploads" once by hand to fill the latest 15
   uploads, then check New Uploads.

To roll back, disable the workflow. The table and page are harmless while
empty, and a later migration can drop them.
