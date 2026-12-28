# Design

## Context

- There is no backend server. Scheduled work already runs as GitHub Actions
  (`keep-supabase-awake.yml`, repo secrets `SUPABASE_URL` and
  `SUPABASE_ANON_KEY`). `report-workflow-failures.yml` opens an issue when a
  listed workflow fails on `main`.
- YouTube's public Atom feeds (`feeds/videos.xml`) answered 503 for every
  channel, Google's own included, on 2026-12-28, so they cannot be relied on.
- The `youtube` edge function already holds `YOUTUBE_API_KEY`. The Data API's
  `playlistItems` lists a channel's uploads (playlist id: the channel id with
  `UC` replaced by `UU`), newest first, 50 a call, for 1 quota unit of the free
  10,000 a day.
- Titles look like "FlipTop - Zaito vs K-Ram", "FlipTop - Shehyee vs Keelan @
  Isabuhay 2026 Semifinals" and "Motus Battle - SIEGE vs DAVE DENVER |
  Pedestal 5 Finals".
- `battles.youtube_id` is unique and set by trigger from
  `youtube_video_urls[1]`. A battle can carry more URLs in
  `youtube_video_urls`. Ids use `public.prefixed_id('<prefix>')`. Admin RLS
  uses `public.is_admin()`.
- The battle create drawer (`BattleFormDrawer`) is opened from a zustand store
  (`useBattle`: `setOpenDrawer`, `setDrawerType('create')`) with empty initial
  values.

## Goals / Non-Goals

**Goals:**
- No new API key; about 48 quota units a day. The check is idempotent and safe
  to re-run.
- "Not yet added" is computed, not stored, so it can never go stale.
- Adding a channel later is a one-line change.

**Non-Goals:**
- Creating battles automatically. A title cannot reliably name the emcees,
  event or league, so an admin decides.
- Backfilling more than each channel's latest 50 videos.
- Watching channels other than FlipTop and Motus Battle in this change.

## Decisions

### 1. The workflow calls the `youtube` edge function
`.github/workflows/watch-youtube-uploads.yml` runs on `cron: '17 * * * *'`
and `workflow_dispatch`, with `timeout-minutes: 5`. It is one `curl` to
`functions/v1/youtube` with `{ "action": "uploads" }` and the repo secret
`SUPABASE_SECRET_KEY`, so it needs no checkout or install. The project URL is
public (the site ships it), so it is written in the workflow.
- The action refuses any caller without a secret key (403). It checks the key's
  shape first, like `refresh`, so visitors do not cost an Auth call.
- *Alternative:* the public Atom feed from a Node script. It needs no key, but
  it was down for every channel while this was built.
- *Alternative:* putting `YOUTUBE_API_KEY` in GitHub too. One more copy of a
  key that the function already has.

### 2. Reading and filtering are pure and tested
`youtube/uploads.ts` (no imports, fetch passed in) exports `WATCHED_CHANNELS`,
`isBattleTitle(title)`, which uses `/(^|\s)vs\.?(?=\s|$)/i`, and
`battleUploads(channel, key, fetcher)`, which returns rows to store. It throws
on a missing key, a non-2xx answer or an answer without `items`, so a broken
answer never looks like "no uploads".

### 3. Upsert ignores duplicates
The action calls `upsert(rows, { onConflict: 'youtube_id', ignoreDuplicates:
true })`. A known upload is left untouched: its `first_seen_at` stays, and
so does `dismissed_at`. Channels are independent: one that fails does not stop
the other from being stored, but the action then answers 502 naming it, which
fails the run so it gets reported.

### 4. Table and pending list
```sql
create table public.youtube_uploads (
  id text primary key default public.prefixed_id('ytu'),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  channel_id text not null,
  channel_name text not null,
  title text not null,
  published_at timestamptz not null,
  thumbnail_url text,
  first_seen_at timestamptz not null default now(),
  dismissed_at timestamptz,
  dismissed_by uuid references public.profiles (id) on delete set null
);
```
RLS allows admin select, and admin update of `dismissed_at`/`dismissed_by`
only (column-level `grant update (dismissed_at)` to authenticated, with a
trigger stamping both from `now()` and `auth.uid()`).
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

- [More than 50 uploads between runs loses some] → It runs hourly, and the
  channels post a few a week.
- [The YouTube API or quota fails] → The run fails, gets reported, and the next
  hour retries. Nothing is lost while the videos stay among the latest 50.
- [Titles with "vs" that are not battles (e.g. a recap)] → Dismiss.
- [Battles uploaded with a different title convention] → `isBattleTitle` is
  one tested function, easy to widen.
- [A secret in GitHub with write access] → It is the same key class the
  owner already holds. It is only used by this workflow's step env.
- [Scheduled workflows pause after 60 days of no repo activity] → The repo
  is active. The failure report doesn't cover a paused schedule, which is
  noted in CLAUDE.md.

## Migration Plan

1. Push the migration (`supabase db push`, see `supabase/CLAUDE.md`).
2. Deploy the `youtube` function. The repo secret `SUPABASE_SECRET_KEY` is
   already added (2026-12-28).
3. Merge. Run "Watch YouTube uploads" once by hand to fill the latest 50
   uploads per channel, then check New Uploads.

To roll back, disable the workflow. The table and page are harmless while
empty, and a later migration can drop them.
