# Design

## Context

`packages/utils/src/time.ts` already computes the current month with an `Intl.DateTimeFormat` fixed to `Asia/Manila`. `formatShortDate` calls `toLocaleDateString` without a time zone and `formatIsoDate` uses `toISOString()` (UTC). Both run during SSR on Railway (UTC) and again in the browser.

## Goals / Non-Goals

**Goals:** every date helper gives the same output under `TZ=UTC`, `TZ=Asia/Manila` and any other zone.

**Non-Goals:** changing stored data; the copyright year in the footer and the client-only "just now" timestamp after posting an annotation.

## Decisions

- **One site time zone, `Asia/Manila`, as a module constant.** Alternative: take the zone as a parameter. Nothing needs another zone, and a fixed zone keeps call sites unchanged.
- **`formatIsoDate` via `Intl.DateTimeFormat('en-CA', { timeZone, year, month: '2-digit', day: '2-digit' })` and `formatToParts`**, assembling `YYYY-MM-DD` from parts rather than trusting the `en-CA` string layout.
- **`formatShortDate` keeps `toLocaleDateString('en-US', …)` and adds `timeZone: 'Asia/Manila'`.**
- **`formatMonthYearLabel` builds the date with `Date.UTC` and formats with `timeZone: 'UTC'`**, so it never depends on the device zone (output unchanged).
- **SEO year** comes from `formatIsoDate(date).slice(0, 4)` instead of `getFullYear()`, so an event on 1 January PHT is not filed under the previous year on the server.
- Formatters are created once at module scope, like the existing month formatter.

## Risks / Trade-offs

- [Three events are stored at `00:00Z`] → in Manila they are 08:00 the same day, so their date does not change.
- [Tests depending on the machine's zone] → tests use explicit `Z` instants and also run the helpers in a child process with `TZ=UTC` and `TZ=Asia/Manila` to prove the output matches.
