# Proposal

## Why

Line search results stopped showing who spat a line (change
`line-search-pagination`) because transcripts still carry raw labels such as
"SPEAKER 03" instead of emcee names. Once transcripts map each speaker label to
an emcee, search results should show that emcee again.

## What Changes

- Verse results in the search box show the emcee who spat the line, next to the
  battle name, when the line's speaker is mapped to an emcee of that battle.
- Lines whose speaker is still an unmapped label keep showing the battle only.
- Optionally, searching an emcee's alias can match their lines again.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `site-search`: verse results show the mapped emcee name.

## Impact

- `supabase`: line search function returns the mapped emcee (alias, slug) per line.
- `packages/data` types, `apps/web` search dialog.
- Depends on transcript data mapping speakers to emcees (admin verse editing).
