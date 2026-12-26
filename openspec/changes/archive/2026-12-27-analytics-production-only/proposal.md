# Proposal

## Why

Google Analytics runs wherever an analytics id is configured, including a developer's localhost, so test visits are counted as real ones. Staging is free of it only because its id happens to be unset.

## What Changes

- Analytics runs only on the live site: a build with an analytics id and the indexable setting equal to `true`, which only production has.
- Staging and local development render no analytics, even with an id configured.
- A production build opened on localhost requests no analytics script and records nothing.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-navigation`: page views are tracked only on the live site.
- `page-loading`: the analytics script is requested only on the live site.

## Impact

- `apps/web`: `lib/analytics.ts` and its tests, `components/GoogleAnalytics.tsx`, `CLAUDE.md`, `CHANGELOG.md`.
- No new environment variable, dependency or change to the Content-Security-Policy.
