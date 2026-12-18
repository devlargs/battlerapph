# Proposal

## Why

Moving between pages on the public site waits for the next page's data before anything changes, so on a slow connection a click looks like it did nothing. A thin progress bar at the top of the window tells visitors the page is on its way.

## What Changes

- Show a thin, accent-coloured progress bar along the top of the window while a navigation between pages is loading, and finish and hide it when the page is ready.
- Navigations that finish almost at once (preloaded pages) show no bar, so it never flickers.
- Uses the small `nprogress` library (no environment variables), styled with the site's own theme colours; the user asked for it by name.

## Capabilities

### New Capabilities

### Modified Capabilities
- `site-navigation`: adds a navigation progress indicator to the site's shared frame.

## Impact

- `apps/web`: new dependency `nprogress` (+ `@types/nprogress` dev), a small component mounted in the root document, CSS for the bar in `styles.css`, changelog line.
- No admin, data, or Supabase changes.
