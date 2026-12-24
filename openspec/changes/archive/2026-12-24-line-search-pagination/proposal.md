# Proposal

## Why

The search box shows at most 8 verse lines, so a word like "tangina" that is
spat thousands of times looks like it only appears 8 times, and visitors think
the archive is not searched in full. Each line also leads with a raw transcript
label such as "SPEAKER 03", which is not yet mapped to the emcee and reads as
broken data.

## What Changes

- The search box's Lines group returns every matching line, a page at a time,
  with a "Show more lines" control, instead of stopping at 8.
- The Lines group header shows how many lines (about) and how many battles
  match, for one-word queries; for several words it shows the battle count.
- Verse results no longer show the transcript speaker label; each line shows
  the battle it was spat in and its timestamp.
- Line search matches the lyric text only (not the speaker label), because the
  label is no longer shown.
- New public SQL function for paged line search, bounded per call (it reads
  only the lyric lines of a few battles per page and never counts every line),
  plus a per-word line count kept by trigger so totals cost nothing at query
  time.
- Bringing the speaker back (as the emcee's name) is parked in a separate
  change, `line-search-speaker-names`.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `site-search`: verse results are paged and complete instead of capped at 8;
  the Lines group shows totals; verse results hide the speaker label; the
  bounded-candidate rule now applies only to the 8 quick lines other clients
  still get from the omnisearch call.

## Impact

- `supabase/supabase/migrations`: new migration (word line counts, trigger,
  `web_search_verse_lines`), check in `tools/src/migration-checks/`.
- `packages/data`: new query, types and infinite query options for paged lines.
- `apps/web`: search dialog Lines group (`OmnisearchResults.tsx`, `Navigation.tsx`, a new hook), CHANGELOG.
