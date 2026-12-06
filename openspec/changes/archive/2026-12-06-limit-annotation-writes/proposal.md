# Proposal

## Why

Any signed-in visitor can save as many annotations as they like, each up to
5,000 characters, and they do not have to belong to a real line. Every battle
page then loads all of them. One script with one account could fill the
database to the plan's size cap in minutes and make battle pages very heavy.
Accounts are free to create, so per-account limits are needed (issue #10).

## What Changes

- An annotation must point to a line that exists in that battle, and its
  span must fit inside the line's text.
- An explanation can be at most 1,000 characters (down from 5,000). The
  annotation forms stop typing at that length.
- An ordinary signed-in user can save at most 30 annotations an hour and 500
  in total. Admins and server-side jobs are not limited. Going over the limit
  saves nothing, and the form says why.
- A battle page loads at most the 500 newest annotations.
- These rules are enforced by the database, so a direct API call gets the
  same limits as the site.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `line-annotations`: the explanation length drops to 1,000 characters,
  annotations must match a real line and span, and per-user hourly and total
  limits and a per-battle read limit are added.

## Impact

- New Supabase migration: trigger on `line_annotations`, tighter `body`
  check, `web_battle_annotations` returns at most 500 rows. Applied to the
  hosted project.
- `tools/`: migration checks for the new rules; existing annotation checks
  insert against real lines.
- `apps/web`: the annotation service maps the new errors; both annotation
  forms cap the explanation length and show the limit messages.
- Live data: 2 annotations today, both short and on real lines, so the new
  rules reject nothing already stored.
