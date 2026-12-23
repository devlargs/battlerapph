# Design

## Context

`/stats` is reached from the web header, footer and error page, is listed in the sitemap and cache rules, and is an app-link path shared with the mobile app through `@battlerapph/utils` (which feeds both the web's `apple-app-site-association` / `assetlinks.json` and the app's routing). The mobile app also has its own Stats screen and Android intent filter in `app.json`.

## Goals / Non-Goals

**Goals:**
- No visible or crawlable trace of `/stats` on the website or in the app.
- Bringing the page back later is a matter of applying the `stats-page` change.

**Non-Goals:**
- Removing the leaderboard data, query (`referenceLeaderboardsQueryOptions`) or the web hook; the hidden home "Most referenced" block still points at the hook for its restore.

## Decisions

- **Delete the page code rather than hide it behind a flag.** The route file, `ReferenceStats` and its link helper (plus test) are deleted; git history and the `stats-page` change keep them. A flag would leave a dead, still-typechecked page around. Alternative (keep files, unlink them) rejected because unreachable components rot unnoticed.
- **Remove `/stats` from the shared app-link paths.** Otherwise iOS/Android would keep opening the app for a URL the app no longer has a screen for.
- **Keep the future behavior as an unapplied change (`stats-page`)**, the same way `trivia-page` waits, so `openspec/specs/` stays the truth about what runs today.

## Risks / Trade-offs

- [Old links and search results to `/stats` now 404] → acceptable while the site is in maintenance mode and the page is new; the sitemap no longer lists it so crawlers drop it.
- [Installed app builds still claim `/stats` until updated] → the next TestFlight build from `staging` carries the change.
