# Proposal

## Why

The Google Analytics script is 181 KB compressed, the largest script on every page, and it starts downloading from the head together with the stylesheet. It competes with the CSS and fonts for bandwidth and delays first paint (issue #58).

## What Changes

- The browser requests the Google Analytics script only after the page's `load` event, once it is idle.
- Page views and events recorded before the script arrives wait in the page and are sent when it does, so the first page view still counts.
- Visitors who leave before the script has loaded may not be counted. This is accepted.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-loading`: adds a requirement that the analytics script waits for the page to load.
- `site-navigation`: page views are recorded once each even when they happen before the analytics script arrives; a visit that ends before that may go uncounted.

## Impact

- `apps/web`: `components/GoogleAnalytics.tsx`, `lib/analytics.ts` and its tests, `CLAUDE.md`, `CHANGELOG.md`.
- No change to the Content-Security-Policy, dependencies, environment variables or appearance.
