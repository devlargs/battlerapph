# Proposal

## Why

The featured battle is the first battle a visitor sees, with its YouTube views
next to it, but its counts are only recounted once a day with every other
battle. They can be almost 24 hours behind while the battle is being promoted.

## What Changes

- A scheduled GitHub Actions workflow, **Update featured battle stats**, runs
  every 30 minutes (and by hand). It asks the `youtube` edge function to
  recount this month's featured battle.
- The `youtube` function gets a `featured` action, for callers with the
  project's secret key only. It finds the battle featured for the current month
  in Philippine time and stores its views, likes and counted date.
- `report-workflow-failures.yml` also watches the new workflow.

Out of scope: recounting other battles more often, past months' featured
battles, and any change to how the website shows the counts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `youtube-integration`: adds the frequent recount of the featured battle and
  who may start it.

## Impact

- `.github/workflows`: new `update-featured-battle-stats.yml`, and the list in
  `report-workflow-failures.yml`. Uses the existing repo secret
  `SUPABASE_SECRET_KEY`.
- `supabase/supabase/functions/youtube/index.ts`: the `featured` action.
  Deployed by hand with the Supabase CLI.
- Docs: root `CLAUDE.md`, `supabase/CLAUDE.md`, `supabase/CHANGELOG.md`.
- YouTube quota: 1 unit a run, about 48 of the 10,000 a day.
- No migration, app change, new dependency or new secret.
