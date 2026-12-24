# Design

## Context

Nitro's cache (`ocache`) serves an expired copy once while refreshing it. Without `staleMaxAge` that copy can be any age. On the browser side every option in `@battlerapph/data` carries its own `staleTime`, which wins over any default set on the query client or in `useApiQuery`, and is measured from the server's render time.

## Goals / Non-Goals

**Goals:** no repeated download for any copy the server may serve; a known limit on how old a served page is.

**Non-Goals:** the mobile app's lifetimes, clearing cached pages when an admin saves, and the size of the cache.

## Decisions

- **One constant for both sides** (`lib/archive-lifetime.ts`). `staleMaxAge` is that hour minus the page's own lifetime, and the browser's `staleTime` is the same hour. A longer `staleMaxAge` than `staleTime` would bring the second download back. The issue's example of `staleMaxAge: 3600` would allow 75 minutes, so the hour is the total instead.
- **`useArchiveQuery` beside `useApiQuery`.** It overrides the option's `staleTime`; `useApiQuery` keeps the 5-minute default for signed-in data and respects options with their own lifetime (YouTube recount, random names). Raising `apiQueryDefaults` was rejected because it changes the mobile app. Overriding inside `useApiQuery` was rejected because it would catch signed-in data.
- **`requireForSsr` applies the same lifetime**, so a list loader does not prefetch data the page's hook considers current.

## Risks / Trade-offs

- Corrections show up to an hour late on rarely opened pages → accepted in the issue; busy pages still refresh every 15 minutes (home every 5).
- A page nobody opened for an hour is rendered on the next visit instead of served old → this is the limit working as intended.
- A device whose clock runs fast sees data as older and may download it again → same as today.
