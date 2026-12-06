# Proposal

> **Planned on 2026-12-07.** Phase **A** of the mobile app. Order:
> `shared-data-package` -> **this change** -> `apple-sign-in` +
> `account-deletion` -> `mobile-app-accounts` (B) ->
> `mobile-app-contributions` (C). This change needs `shared-data-package`
> to have landed first.

## Why

Most Battle Rap PH visits are someone looking up a battle and watching it, and most of those people are on a phone. The website works in a mobile browser, but watch mode was built for a wide screen, there is no home-screen presence, and links shared in group chats open in a browser tab. A native app for Android and iOS, starting read-only, puts the core use (find a battle, watch it with synced lyrics) one tap away without needing accounts first.

## What Changes

- New Expo app `apps/mobile` (package `battlerapph-mobile`) for Android and iOS, named "Battle Rap PH", id `com.battlerapph.app`.
- Read-only, with no sign-in: home, battles, emcees, events, venues, stats and search, using the same data as the website through `@battlerapph/data`.
- A bottom tab bar (Home, Battles, Emcees, Events, More) replaces the website's header and footer. Search is in every tab's header. Lists load more as you scroll instead of Prev/Next pages.
- One battle screen merges the website's battle page and watch mode: a pinned video, a **Lyrics** tab (synced lyrics with watch mode's rules and settings) and a **Battle** tab (emcees, judges, more from the event). Landscape plays the video full screen.
- Website links open the app: `battlerapph.com/battles/...`, `/emcees/...`, `/events/...` and `/locations/...` open the matching screen when the app is installed (Universal Links / App Links), and the website otherwise.
- The website gains standalone `/privacy` and `/terms` pages, which the store listings need, and the footer buttons link to them. It also serves the two `.well-known` files for app links.
- Releases: an `app-v*` tag makes a self-hosted GitHub runner on the maintainer's Mac build both platforms and upload them to TestFlight and Google Play internal testing. A manual "promote" run sends that same build to App Store review (released automatically on approval) and Play production.
- No analytics or tracking in the app, so both stores' privacy forms can declare that no data is collected.

## Capabilities

### New Capabilities

- `mobile-browsing`: the app's navigation, lists, detail screens, search, sharing and error states.
- `mobile-battle-screen`: the app's battle screen: video, synced lyrics, battle details and how links open it.
- `mobile-app-links`: which website addresses open the app, and what happens when the app is not installed.
- `mobile-releases`: how app builds reach TestFlight, Play testing and the stores, and who can trigger them.
- `legal-pages`: the website's standalone privacy policy and terms pages.

### Modified Capabilities

- `site-navigation`: the footer's Terms and Privacy buttons link to the new pages instead of opening dialogs.
- `maintenance-mode`: `/privacy`, `/terms` and the `/.well-known` app-link files stay reachable while maintenance mode is on, because the store listings and app links depend on them.

## Impact

- New `apps/mobile` workspace: Expo SDK, expo-router, NativeWind, react-native-youtube-iframe, TanStack Query, `@battlerapph/data`, `@battlerapph/utils`. Root lockfile, turbo `typecheck` / `test` / `lint`. It has no `build` turbo task, because native builds only run on the Mac.
- New `packages/tokens` (`@battlerapph/tokens`): the light and dark colour palette shared by the website and the app.
- `apps/web`: `/privacy` and `/terms` routes, the footer links, and `/.well-known/apple-app-site-association` plus `/.well-known/assetlinks.json`.
- `.github/workflows`: `release-app.yml` (tags `app-v*` from `apps/mobile/CHANGELOG.md`), `build-app.yml` and `promote-app.yml` (self-hosted macOS runner, tag and manual triggers only), and both added to `report-workflow-failures.yml`.
- Repo settings: require approval before workflows run for outside contributors.
- Accounts and secrets, not in the repo: Apple Developer Program, Google Play developer account, an Expo account token, an App Store Connect API key, a Play service-account key, and the Android upload keystore. These live as GitHub secrets and in `devlargs/battlerapph-env`.
- Root `CLAUDE.md`: the new app, its commands and its release flow.

## Before the first store release

- Join the Apple Developer Program (paid yearly) and create the Google Play developer account (one-time fee).
- Create the app records in App Store Connect and the Play Console by hand. Fill in the privacy, age-rating, content-rating and data-safety forms once.
- A personal Google Play account created after November 2023 must run a closed test with at least 12 testers for 14 days in a row before production is allowed. Start this as soon as the first internal build exists.
