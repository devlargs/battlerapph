# CLAUDE.md

## What this folder is

The Battle Rap PH backend: `supabase/config.toml`, forward-only SQL
migrations, and the edge functions that need a secret the clients cannot hold.
It replaced the NestJS + MongoDB API (and Meilisearch) in December 2026. Two
clients depend on it: `apps/web` (public site, anon key + user sessions) and
`apps/admin` (admin console, admin sessions).

## Commands

Run from this folder (`supabase/`):

```bash
npx supabase login                          # once per machine
npx supabase link --project-ref <ref>       # link to the hosted project
npx supabase migration list                 # what is applied vs pending
npx supabase db push                        # apply pending migrations

npx supabase start                          # local stack in Docker
npx supabase db reset                       # replay every migration locally

npx supabase functions deploy submit
npx supabase functions deploy youtube
npx supabase functions deploy admin-users
npx supabase secrets set RECAPTCHA_SECRET_KEY=<key> YOUTUBE_API_KEY=<key>
```

`npm run test` at the repo root replays every migration into PGlite with
Supabase stubs (`tools/src/verify-migrations.mjs`) and runs the RLS and
function checks there — that is the gate CI uses, no Docker needed. Add a
check (in `tools/src/verify-migrations.mjs` or a file in
`tools/src/migration-checks/`) for every schema change. Migrations and
functions deploy separately: `db push` does not carry a function change.

## Migrations

Named `<UTC timestamp>_<snake_case_summary>.sql`, applied in filename order,
**append-only**: never edit one that has been pushed; add a new one and
`create or replace` functions there.

## Data model

- **Ids keep the Mongo shape**: text `<prefix>_<uuid>` (`btl_`, `emc_`, `evt_`,
  `leg_`, `loc_`, `rpn_`, `tch_`, `jdg_`, `fnd_`, `vgr_`, `vrf_`,
  `ann_`, `fbt_`, `ctc_`, `fdb_`, `sts_`, `rev_`, `ytu_`, `msd_`) via `public.prefixed_id(prefix)`, so
  every URL and stored reference from the Mongo era still resolves. Users are
  the exception: `profiles.id` is the `auth.users` uuid and `legacy_id` keeps
  the old `usr_` id.
- **Columns are snake_case**; both clients map rows by hand. JSON inside
  `battles.verses`, `rhyme_tags`, `judging` and the `save_battle_verses`
  arguments keeps the API's camelCase field names.
- **Slugs are set by trigger** (`sync_slug`, same rule as largs-utils
  `generateSlug`) from `name` / `alias`; an insert that brings its own slug
  keeps it (the import).
- **`created_by` / `updated_by` are stamped by trigger** (`stamp_audit`) from
  `auth.uid()`. A client cannot spoof them; with no caller (service role, the
  import) the supplied values are kept.
- **`locations.card_image`** is a small webp copy of the venue's picture for
  cards. A trigger clears it when the picture changes without a new copy;
  clients then show the picture itself. `emcees.card_image`, `emcees.face_image`
  (a small square) and `events.card_image` work the same way, and storing only
  copies keeps `updated_at`. Fill in missing ones with
  `npm run backfill:picture-copies -w battlerapph-tools` (`-- run`; add
  `external` to copy pictures hosted on other sites, which is the owner's call).
- **`emcees.youtube`**, and a league's or founder's `website` that is a YouTube
  channel, plays in the website's window only as a `/channel/UC…` (or
  `/user/…`) address. Convert handles and custom names with
  `npm run backfill:youtube-channels -w battlerapph-tools` (`-- run`).
- **`locations.google_embed_url`** holds only a Google Maps embed address (the
  website frames it); a share link goes in `google_maps_url`. No constraint
  enforces it, the admin form does.
- **Battle participants live in `battle_emcees`** (`position`, `is_winner`).
  Write a battle only through `save_battle(p_id, p_battle, p_emcee_ids,
  p_winner_ids)`, which validates the type's emcee/winner counts, promo rules,
  YouTube links and name uniqueness, and replaces the participants in the same
  transaction. A battle whose video is not out yet has no links; `p_battle` must
  say `no_video_yet` to save it that way (read, never stored). A battle that becomes promo or changes format loses its
  judging, a battle bound to a tournament match keeps its format, and a main
  battle's parts always share its promo setting. Errors start with a stable
  `battle_*` key.
- **Incomplete events and venues are not public.** Every `web_*` read leaves out an event or
  venue whose `is_complete` is false: lists, counts, search, sitemap, and its page (null). A
  battle of a hidden event stays public, with no event (card `event._id` is `''`, hit
  `eventId` null) but with its league, so join `events` twice where both are needed (`vev` for
  the visible event). A new `web_*` function that reads events must do the same.
  `events.youtube_playlist_url` (canonical playlist link, checked) is read only by the admin.
- **`battles.is_main_event`** marks an event's main event (not a "main battle",
  which is part 1 of a split upload). A trigger keeps at most one per event by
  unmarking the previous one, and never marks a later part. Do not replace it
  with a battle id on `events`: a second foreign key between the two tables
  makes every `event:events(...)` read ambiguous for PostgREST.
- **A tournament's `is_complete` follows its bracket**: triggers set it when
  the final gets a winner and clear it when that winner is removed; it can
  only be set by hand on a tournament without a champion.
- **Tournament accolades are written by triggers** into `emcees.accolades`
  (`sync_tournament_accolades`) when the final or a semifinal changes, and
  follow a rename or delete. The exact text (`tournament_accolades(name)`) is
  the only link to the tournament, so change its format only with a migration
  that rewrites the stored ones. `web_emcee_detail` matches the same text to
  return `accoladeTournaments`, which the website links.
- **`battle_records` is a view**, not a table: every participant of a
  non-promo battle that has a winner. `emcee_stats` and `emcee_records` read it
  (the API's `emceeStats` JSON shape is preserved).
- **Verses**: `battles.verses` (jsonb array) is the source of truth;
  `battle_lines` is rebuilt from it by trigger and is what line search reads
  (a GIN index on `to_tsvector('simple', speaker || ' ' || text)`, plus a
  trigram index on `text`; match on that exact expression so the index is used).
  It is most of the database, so it stores no tsvector and has no `uid` index
  (uid lookups go through the primary key with `battle_id`); size any new
  per-line table against the 500 MB Free-plan cap first (issue #13).
  `lyric_words.line_count` (lines whose text holds the word) is kept by
  statement triggers on `battle_lines` and feeds the `web_search_verse_lines`
  totals.
  Verse line search narrows battles through a compact word index kept by the
  same trigger (the `/battles` list does not match lyrics): `lyric_words` (each distinct word once, `collate "C"`, int id) and
  `battle_lyric_words` (per battle, the int array of its word ids, GIN). Look
  prefixes up with an explicit range (`word >= w and word < w || chr(1114111)`),
  not `like w || '%'`, which the planner cannot index (issue #14).
  Never write `battle_lines` directly. `save_battle_verses` replaces lines and,
  when given, rhyme tags, verse groups and references atomically; the admin
  console normalises them first. Each save bumps `battles.verses_revision` and
  returns it; given `p_expected_revision`, a save based on an older revision
  raises `battle_verses_stale` (issue #21). A save keeps a `PUBLISHED` battle
  published, sets any other to `IN_PROGRESS`, and `EMPTY` when no line is left. `verse_clean` is derived from `verse`.
- **Hidden lines** carry `"hidden": true` in `battles.verses` (absent on shown
  lines) and never reach the public. They get no `battle_lines` row, so a
  function that reads `battle_lines` excludes them by itself; one that reads
  `battles.verses`, `rhyme_tags`, `verse_groups` or `verse_references` for the
  site must leave them out, as `web_battle_detail` does (it also clamps verse
  groups to their shown lines).
- **`youtube_uploads`** holds battle uploads found on the watched channels
  (`functions/youtube/uploads.ts`: add a channel there and redeploy). Only the
  `youtube` function's `uploads` action adds rows; admins read them and may set
  only `dismissed_at` (a trigger stamps the time and admin). The view
  `youtube_uploads_pending` leaves out those a battle already uses, in any of
  its links; that is computed, never stored.
- `set_emcee_links` and `set_league_founders` replace an emcee's reppins and
  techniques, and a league's founders, atomically.
- **`founders.emcee_id`** links a founder to the emcee they are (unique, cleared
  when the emcee is deleted). `web_league_detail` returns `founderProfiles`, with
  the linked emcee's picture first, and the emcee's name and links where the
  founder's are empty (never copied into the founder); its older `founders` list of names is only
  for website builds from before that field.
- **Images**: the `image` column holds a full URL. Rows imported from Mongo
  either keep the old CloudFront URL or point at the `images` bucket after
  `--copy-images`. New uploads go to the public `images` bucket keyed
  `<entity>/<file>` (admin write only), always with `cacheControl: '31536000'`:
  a changed picture gets a new address. `npm run fix:stored-pictures -w
  battlerapph-tools` (`-- run`) repairs files with a shorter lifetime or a
  wrong `--w=…--h=…` in their name. Check a lifetime with a GET, not
  `curl -I`: storage answers every HEAD with `no-cache`. Nothing writes or reads
  `image_blur_hash` any more; the columns are left over from the Mongo data. `profiles.image` is a link: the Google
  picture, or a file in the `avatars` bucket.

- **Profile pictures**: the public `avatars` bucket (webp/jpeg/png, 1 MiB) holds
  `<user id>/<file>`. Policies let a user add, list and delete only in their own
  folder, at most 5 files (`has_avatar_room()`). Storage files do not follow a
  deleted auth user, so anything that deletes one calls `deleteAvatars`
  (`functions/_shared/avatars.ts`) first.
- **Usernames** changed by their owner must match `isValidUsername`
  (`@battlerapph/utils`); the `profiles_username_rule` trigger enforces it
  (`profile_username_invalid`). Older usernames stay valid until changed.
- **Suggested pictures**: an avatar suggestion (emcee feedback, field `image`)
  holds either a `https://` link or the path of a file in the private
  `suggestions` bucket (`emcee/<uuid>.<ext>`, webp/jpeg/png, 2 MiB). Only
  `submit` adds files; admins and the feedback's author read them (signed
  URLs), superadmins delete them. The path names no user, so it stays with the
  feedback after an account is deleted.

## Security invariants

- **RLS is the security boundary.** Content tables are readable by `anon`.
  Insert/update need `is_admin()` (role `admin` or `superadmin`); deleting
  content is `is_superadmin()` only, as it was in the API. Join tables and
  `verse_groups` / `verse_references` / `featured_battles` follow admin for
  every write.
- **Lyrics are not bulk-readable** (issue #12). `anon` and `authenticated`
  have column-level `select` on `battles` without `verses`, `rhyme_tags`,
  `verse` and `verse_clean`, and no access to `battle_lines` or the word index. A column added
  to `battles` later is **not** readable by clients until a migration grants
  it (`lyric-reads.mjs` fails if one is missing). The site reads lyrics only
  through `security definer` `web_*` functions that return one battle or a
  clamped page and do bounded work per call (`web_battle_detail`, `web_recent_battles`, `web_search_*`,
  `web_omnisearch`, `web_quick_search_lines`, `web_find_line`; `web_search_lines`
  counts every match, so only the owner may run it); any new function that reads those
  columns or `battle_lines` for the site must be `security definer` too, with
  bounded output. Admins read them through `admin_battle_texts(ids)` (at most
  100 ids). `save_battle` is `security definer` with its own `is_admin()`
  check because it reads and returns whole rows.
- **Roles cannot be self-assigned.** `handle_new_user` always creates a `user`
  profile. `profiles_guard_update` lets only a superadmin change `role`,
  `email` or `signed_in_via`, and never their own role. Role lookups in
  policies go through the `SECURITY DEFINER` helpers `is_admin()`,
  `is_superadmin()` and `current_user_role()` so `profiles` policies never
  recurse.
- **Blocked accounts**: `set_user_blocked(p_user_id, p_blocked)` (security
  definer: an admin for `user` accounts, a superadmin for any but their own) is
  the only way to write `profiles.blocked_at`; it also sets
  `auth.users.banned_until` and deletes the account's sessions. An access token
  outlives its session by up to an hour, so PostgREST runs
  `refuse_blocked_user()` before **every** API request (`pgrst.db_pre_request` on
  the `authenticator` role) and answers `account_blocked` (403). An error in that
  function takes the whole API down: keep it tiny, and undo with
  `alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config'`.
  Storage and realtime skip that check, so their policies must go through
  `is_admin()`, `is_superadmin()` or `has_avatar_room()`, which all refuse
  blocked accounts; a new upload policy for users needs the same condition.
- **`profiles` is owner-or-admin to read.** What anyone may see of a user
  (annotation and edit bylines) goes through `public_profiles(uuid[])`, which
  names its columns; adding one publishes it to everyone.
- **Contacts and feedback have no insert policy.** They arrive through the
  `submit` function, which inserts with the service role. Admins read/update
  them; superadmins delete. Limits (issue #16): contact 5 an hour per IP;
  feedback 100 an hour per user and 500 an hour per IP, of which uploaded
  avatar pictures 10 an hour per user and 30 an hour per IP. The function validates
  the body and asks `submission_limit(kind, ip, user, picture)` (service role only)
  **before** reCAPTCHA, so rejected requests never cost a siteverify call; the
  `submissions_guard` insert trigger enforces the same limits under an advisory
  lock (SQLSTATE 54000, answered as 429). `clientIp` reads `cf-connecting-ip`,
  then `sb-forwarded-for`: on the hosted project the gateway sets both and a
  client cannot (a supplied `x-forwarded-for` is overwritten, a supplied
  `cf-connecting-ip` is refused by Cloudflare). There is no retention purge of
  old inbox rows yet.
- **Own feedback**: `web_my_feedback(p_status, p_limit, p_offset)` (security
  invoker, `created_by = auth.uid()` only, at most 50 a page) returns
  `{ items, totalCount }` with each item's `target { name, slug }`.
  `withdraw_feedback(id)` (security definer) lets the author mark their own
  pending item `withdrawn`; it is never deleted, so it keeps counting towards
  the limits. `feedbacks_status_guard` keeps `withdrawn` final for everyone and
  lets only a pending item become withdrawn (`feedback_withdrawn`,
  `feedback_withdraw_not_pending`, `feedback_not_withdrawable`).
- **Public user pages**: `profiles.show_feedback` (on by default; accounts from before
  2026-12-29 kept the old default, off; set by the owner) lets anyone read a user's feedback, only through
  `web_user_feedback(p_username, p_limit, p_offset)` (security definer; every
  field it returns is public). It leaves out withdrawn items, corrections of
  lines not in `battle_lines` (hidden ones) and the content of picture
  suggestions; keep it so when adding fields. `web_last_updated_by(p_id)`
  names the later of a record's last editor and the author of its latest
  approved feedback, skipping superadmins and authors who do not share.
  `web_user_annotations` lists the user's annotations whether or not they share.
- **`multi_sounds`** is the verse editor's knowledge base: how a word or phrase is
  split and said in a multi. Only admins read, add, edit and delete it (a plain
  admin may delete here). `phrase_key` is generated and unique; the editor's
  `toPhraseKey` (`apps/admin/src/pages/Verses/lib/multis.ts`) must normalise the
  same way. The website never reads it, and saved multis do not follow it.
- **Likes, dislikes and props**: `contribution_votes` holds one vote per account
  on an annotation or a feedback; clients reach it only through
  `web_contribution_votes(ids)` and `set_contribution_vote(id, 1 | -1 | 0)`, so
  nobody sees who voted. The view `public_contributions` (no client access) is
  the one rule for what the public may see on a user page: the lists, the votes
  and `props` (likes minus dislikes, computed on read) all go through it, so
  change it there. Own contributions take no vote from their author.
- Usernames are unique whatever their capitals (`profiles_username_lower_key`),
  because the website lowercases addresses.
- **Line corrections** (verse feedback) are applied only by
  `review_line_corrections(battle, decisions)`: security definer with its own
  `is_admin()` check, it takes `[{ id, decision: 'approve' | 'reject', suggested }]`
  for one battle and, in one transaction, replaces the approved lines' text in
  `battles.verses`, drops those lines' rhyme tags, bumps `verses_revision` once
  and sets each feedback's status; if any decision is refused nothing is saved.
  Errors start with `line_correction_*` (`forbidden`, `not_found`, `not_pending`,
  `invalid`, `stale` when the line no longer reads the original, `changed` when
  the author edited it after the admin loaded `suggested`).
  `approve_line_correction(id, suggested)` is the same for one correction.
  Admins list feedback through the view `feedback_inbox` (security invoker; one
  row per battle, author and status for line corrections) and read a review with
  `admin_line_corrections(battle, ids)`. The author edits a pending one in place
  with `update_line_correction(id, suggested)`.
- **Annotations** are written by any signed-in user as themselves; the owner
  or an admin edits or deletes. The `line_annotations_guard` trigger rejects a line
  the battle does not have or a span past the end of the line (offsets are
  UTF-16 units, as the browser counts them), and limits each non-admin user to
  30 annotations an hour and 500 in total (`annotation_hourly_limit` /
  `annotation_total_limit`, SQLSTATE 54000). Explanations are 1 to 1,000
  characters. `web_battle_annotations` returns at most the 500 newest, each with
  `authorId` (the author's profile uuid) so the site shows Edit/Delete only to
  the author or an admin.
- **Battle reviews** (`battle_reviews`: rating 1 to 5, text 1 to 2,000
  characters, one per user per battle). Visitors cannot read the table; the
  public list is `web_battle_reviews(p_battle, p_limit, p_offset)` (security
  definer, at most 50 a page, `{ items, total, average }`, each item with
  `author { id, username }` and nothing else of the profile) and
  `web_my_battle_review(p_battle)` returns the caller's own. Signed-in users
  insert as themselves (column grants: `battle_id`, `rating`, `body`), update
  only their own `rating` and `body`, and delete their own; admins delete any
  but edit none. `battle_reviews_guard` refuses the eleventh review by one
  user in an hour (`review_rate_limited`, SQLSTATE 54000).
- **Community votes** (`battle_votes`, one per user per battle by primary key).
  No client can touch the table: `web_battle_votes(p_battle)` returns
  `{ counts, total, mine }` to anyone and `set_battle_vote(p_battle, p_emcee)`
  stores, moves or (null emcee) removes the caller's vote and returns the same
  tally. Only battles with exactly two emcees take votes
  (`battle_vote_not_allowed`). Do not add a foreign key to `battle_emcees`:
  `save_battle` replaces those rows on every save, so a cascade would erase the
  votes; the tally skips votes for emcees no longer in the battle.

## Edge functions

All share `functions/_shared/http.ts` (CORS, JSON, caller and role checks).

| Function | verify_jwt | Who | What |
| --- | --- | --- | --- |
| `submit` | false | anyone (feedback: signed in) | `{ kind: 'contact', recaptchaToken, firstName, lastName, emailAddress, concern }` or `{ kind: 'feedback', recaptchaToken, page, pageId, content, field? }` → `{ success: true }`. Both need reCAPTCHA (v3, score ≥ 0.3), checked after the limits; feedback also needs a session. `page: 'verse'` is a lyric line correction: `pageId` is the battle id and `content` the JSON `{ lineId, lineUid, original, suggested }` (rules in `submit/line-correction.ts`, tested by `tools/src/function-checks/line-correction.test.mjs`); 409 when the stored line no longer reads `original` or the user already has a pending correction of that line. `page: 'battle'` may carry `field: 'matchup'` (a lineup correction in free text) or `field: 'facts'` (a battle facts correction, content `<Fact>: <text>`); the admin applies only a venue it knows (`Venue: <name>`, saved on the battle's event); any other battle field is 400. `page: 'event'` and `page: 'tournament'` need `field: 'facts'` (an event or tournament correction, content `<Fact>: <text>`; the admin can apply only an event's date or a venue it knows, never the rest). `page: 'location'` takes `phone`, `address`, `email` (applied as a difference) or `facts` (a venue correction, content `<Fact>: <text>`, never applied). `page: 'league'` takes `about` (applied as a difference) or `facts` (a league correction, content `<Fact>: <text>`, never applied). `page: 'emcee'` with `field: 'facts'` is a battle history correction (content `<Battle>: <text>`, never applied). `page: 'emcee'` with `field: 'image'` is an avatar suggestion: `picture` (base64, type read from its bytes, at most 2 MiB, stored after the limits and reCAPTCHA) instead of `content`, or a `https://` link in `content` (rules in `submit/picture.ts`, tested by `tools/src/function-checks/picture.test.mjs`); no other feedback takes a `picture`. Secrets: `RECAPTCHA_SECRET_KEY` (`SKIP_RECAPTCHA=true` for local work). |
| `youtube` | false | `thumbnail`/`stats`/`playlist`: admin; `refresh`: anyone, within limits; `recount`: the daily schedule; `featured`/`uploads`: the secret key | `{ action: 'thumbnail', videoUrl, name }` → `{ image }` (uploads to `images/battle/…`); `{ action: 'stats', videoUrls }` (at most 100, asked 50 per YouTube call) → `{ views, likes }`; `{ action: 'playlist', playlistId }` → `{ title, videos: [{ id, title }] }` in playlist order (at most 200 videos, else 400; 404 when private or missing), for the admin's **Add multiple**; `{ action: 'refresh', battleSlug }` → `{ success, message, views?, likes?, countedAt? }`, called by the website's battle page when the counts are a day old. The caller only names a battle. `claim_youtube_refresh(slug, ip, trusted)` (service role only) decides first: one attempt a day per battle, 30 an hour per address (IPv6 by /64), 2,000 a day in all, else 429; the secret key skips the last two. Attempts are in the private `youtube_refresh_attempts`, so `youtube_stats_updated_at` moves only when counts are stored, and a recount keeps `updated_at` (`battles_recount_keeps_date`). It also stores the first video's `youtube_published_at` / `youtube_duration_seconds` / `youtube_hd_thumbnail` (whether `maxresdefault.jpg` exists, null when never checked; all cleared by trigger when the first link changes; backfill with `npm run backfill:video-details -w battlerapph-tools`). `{ action: 'recount', run }` → `{ success, counted }` recounts every battle with a video: `pg_cron` job `youtube-recount` (19:00 UTC) runs `start_youtube_recount()`, which logs a run in the private `youtube_recounts` and posts its one-time id (valid 10 minutes, else 403). Check it with `select * from youtube_recounts order by started_at desc`; run it by hand with `select public.start_youtube_recount()`. The hosted function's address is written in that SQL function. `{ action: 'featured' }` → `{ success, counted, message? }` recounts this month's featured battle (`web_featured_battle()`) through the same path, however recently it was counted; 502 when nothing could be stored. `.github/workflows/update-featured-battle-stats.yml` calls it every 30 minutes. `{ action: 'uploads' }` → `{ success, added }` (titles newly stored) reads the 50 latest uploads of each watched channel (1 quota unit each), keeps titles with the word "vs" and adds new ones to `youtube_uploads`; 502 naming any channel that failed, the others are still stored. `.github/workflows/watch-youtube-uploads.yml` calls it every hour. Secret: `YOUTUBE_API_KEY`. |
| `admin-users` | true | `create`/`delete`: superadmin; `set-password`: admin (only on `user` accounts) or superadmin | `{ action: 'create', email, password, firstName, lastName, role }` → `{ user: { id } }`; `{ action: 'delete', userId }` → `{ success: true }`; `{ action: 'set-password', userId, password }` (8–200 characters, not trimmed, never your own account) → `{ success: true }`. Existing sessions of that user are not signed out. |

The pure helpers in `youtube/videos.ts`, `youtube/uploads.ts` and `youtube/playlist.ts` have no imports so `tools/src/function-checks/*.test.mjs` can run them under Node (`npm run test`).

Errors are non-2xx with `{ error: string }`. The service role key is used only
inside these functions; each re-checks the caller's `profiles.role` itself.

## Auth

Email/password and Google (`[auth.external.google]`, credentials from
`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `_SECRET`). Passwords must be at
least 8 characters (`minimum_password_length`, the same on the hosted project;
`tools/src/migration-checks/auth-config.mjs` keeps it there), because a
scripted sign-up skips the form's own rule (issue #15). Email confirmation is
off (`enable_confirmations = false`, checked by the same file; the hosted
project matches since 2026-12-28), so a sign-up returns a session at once, as
the `user-accounts` spec wants. There is no sign-up
CAPTCHA yet (issue #15). To change one hosted auth setting without touching the
rest, run `supabase config push --remote=<ref>` from a scratch folder whose
`supabase/config.toml` declares only that setting: undeclared ones are left
alone. Run `supabase config diff` first. Add the
production web and admin URLs to the redirect allow-list on the hosted project.
`config.toml` is committed, so it never carries a secret.

## Moving the data over

`tools/src/import-from-mongo.mjs` copies the Mongo database once (re-runnable:
upserts on id, users matched by email). Users keep their passwords — the
bcrypt hashes move into Supabase Auth via `password_hash` — and a Google user
signing in with the same verified email is linked to their imported account.
`--copy-images` also moves every picture from CloudFront into the `images`
bucket. Run `--dry-run` first.

The API's "generate verse" mutation is now the **Generate Verse** button on
the admin console's Battles list (superadmin, local dev console only: yt-dlp +
ffmpeg + whisper.cpp on your machine, saved through `save_battle_verses` with
your own session). See `apps/admin/CLAUDE.md`.

## Judging audit

`save_battle_judging` rejects judging that breaks the console's rules
(comment, vote count, battler, duplicate or unknown judge). Judging stored
before those rules can break them, and the console cannot re-save such a
battle until it is fixed. This read-only query lists those battles with the
`battle_judging_*` keys each one breaks; run it in the SQL editor and fix
what it finds in the console. `tools/src/migration-checks/admin.mjs` runs the
block below, so keep the marker.

<!-- judging-audit -->
```sql
with entries as (
  select
    b.id,
    b.promo,
    b.type,
    e.entry ->> 'judgeId' as judge_id,
    coalesce(e.entry ->> 'content', '') as content,
    case when jsonb_typeof(e.entry -> 'votedFor') = 'array'
      then array(select jsonb_array_elements_text(e.entry -> 'votedFor')) else '{}' end as voted,
    array(select be.emcee_id from public.battle_emcees be where be.battle_id = b.id) as emcee_ids
  from public.battles b
  cross join jsonb_array_elements(b.judging) as e(entry)
),
problems as (
  select id, 'battle_judging_promo' as problem from entries where promo
  union all
  select id, 'battle_judging_invalid' from entries
  where coalesce(judge_id, '') !~ '^(emc|jdg)_'
     or exists (select 1 from unnest(voted) v where not v = any(emcee_ids))
  union all
  select id, 'battle_judging_unknown_judge' from entries
  where judge_id ~ '^(emc|jdg)_'
    and not exists (select 1 from public.emcees x where x.id = judge_id)
    and not exists (select 1 from public.judges x where x.id = judge_id)
  union all
  select id, 'battle_judging_battler' from entries where judge_id = any(emcee_ids)
  union all
  select id, 'battle_judging_duplicate' from entries group by id, judge_id having count(*) > 1
  union all
  select id, 'battle_judging_content' from entries
  where regexp_replace(regexp_replace(content, '<[^>]*>', '', 'g'), '&nbsp;|\s', '', 'g') = ''
  union all
  select id, 'battle_judging_vote_count' from entries
  where cardinality(voted) <> (select s.winners from public.battle_type_shape(type) s)
     or cardinality(voted) <> (select count(distinct v) from unnest(voted) v)
)
select b.id, b.name, array_agg(distinct p.problem order by p.problem) as problems
from problems p
join public.battles b on b.id = p.id
group by b.id, b.name
order by b.name;
```

## Releases

A push to `main` that touches `supabase/` runs
`.github/workflows/release-supabase.yml`: it tags `supabase-v<x.y.z>` when
`supabase/CHANGELOG.md` has an `## [Unreleased]` entry. It does not deploy.
