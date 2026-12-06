# Proposal

## Why

The public site has no error or not-found page of its own (issue #24). When Supabase fails or times out (the Free plan pauses and throttles), a detail page shows the framework's bare "Something went wrong!" box with the raw database error, and a missing page shows an unstyled "Not Found" — at the top level even without the header and footer.

## What Changes

- A branded "not found" page, shown inside the header and footer, for unknown addresses and for battles, emcees, events and venues that do not exist. It keeps answering 404.
- A branded "something went wrong" page, shown inside the header and footer, when a page fails to load. It never shows the error's text, offers "Try again" (reloads the page's data) and a link home, logs the error, and the response answers 500.

## Capabilities

### New Capabilities

### Modified Capabilities
- `site-navigation`: adds the shared not-found and error pages to the site frame.

## Impact

- `apps/web`: router defaults, root route, a new not-found/error component, `AppShell` accepting children so the root-level pages keep the frame.
- No database, edge function, dependency or environment changes.
