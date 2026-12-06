# Proposal

## Why

Every battle's full lyrics (`battles.verses`, tens of kilobytes a battle) and
every lyric line (`battle_lines`) can be read straight from the database API
with the public anon key, up to the API's page limit per request. A single
cheap request returns megabytes, so a loop can use up the project's monthly
egress quickly (issue #12). Neither app needs these raw reads: the site gets
lyrics through its `web_*` functions, one battle or one bounded page of search
results at a time.

## What Changes

- Visitors and signed-in non-admin users can no longer read a battle's lyric
  columns (`verses`, `rhyme_tags`, `verse`, `verse_clean`) or the `battle_lines`
  table directly. Every other battle column stays publicly readable.
- The site's functions that read lyrics (battle detail, recent battles, battle,
  line and header search, line lookup) keep working and return the same
  shapes; they run with the function owner's rights instead of the caller's.
- Admins read those columns through a new admin-only function that returns at
  most 100 battles a call; the admin console's battle list, battle form,
  feedback review and verse editor use it.
- `save_battle_verses` no longer reads `rhyme_tags` while writing, so admins
  can still save verses without direct read access.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-permissions`: public read access no longer covers raw lyric
  columns and verse lines; lyrics are served only through the site's bounded
  functions, and admins read them through an admin-only function.

## Impact

- New migration in `supabase/supabase/migrations` (grants, function security,
  new `admin_battle_texts`), applied to the hosted project.
- `apps/admin/src/api/battles.ts` (reads lyric columns through the new function).
- Checks in `tools/src/migration-checks/`.
- `supabase/CLAUDE.md` security invariants; admin and supabase changelogs.
- The open `faster-site-search` change adds functions that read
  `battle_lines`; they will need `security definer` too.
