# Design

## Context

See `proposal.md` for why. Constraints that shape the approach:

- `shared-data-package` has landed. `@battlerapph/data` holds every public query, the query keys, lyric mapping and annotation rules, and takes its Supabase client from the app through a getter. `@battlerapph/utils` is already platform-neutral.
- The repo is an npm workspaces monorepo with one root lockfile. Everything must work on macOS and Windows, except the native build jobs, which only run on the maintainer's Mac.
- The repository is **public**.
- The maintainer is on the **Expo free plan** and wants every native build to run on their own MacBook. No EAS cloud builds.
- The website's watch mode drives lyrics from the YouTube IFrame API: `hooks/use-youtube-player.ts` exposes `{ seekTo, getCurrentTime }`, and the sidebar reads the time to pick the active line.
- Website colours live in `apps/web/src/styles/tokens.css`, keyed by `data-theme` on `<html>`. That form does not exist in React Native.
- Production web runs in maintenance mode, which redirects every page.

## Goals / Non-Goals

**Goals:**
- A store-ready read-only app whose screens reuse the website's queries unchanged.
- Native builds and store uploads with no paid service beyond the store developer accounts.
- One palette shared by the website and the app.

**Non-Goals:**
- Sign-in, theme choice, annotation writing (phases B and C).
- Offline caching beyond TanStack Query's in-memory cache.
- Over-the-air updates (EAS Update). Every change ships as a store build.
- Tablet-specific layouts. Tablets get the phone layout.
- Landscape lyrics overlay.
- Push notifications.

## Decisions

### 1. Expo with expo-router, routes mirroring the website

`apps/mobile/app/` uses expo-router file routes whose paths match the website: `(tabs)/index`, `(tabs)/battles/index`, `battles/[battleId]/index`, `battles/[battleId]/watch`, `emcees/[emceeId]`, and so on. `watch` renders the same battle screen with the Lyrics tab selected. Matching paths make Universal Links and App Links a direct mapping with no translation table.

*Alternatives:* React Navigation configured by hand. It needs an explicit linking config for every path, and file routes already match how `apps/web/src/routes` is organised.

### 2. Data through `@battlerapph/data`

At startup the app creates one Supabase client with the anon key from `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` (baked in at build time like `VITE_*`). The session is not persisted in A, since nobody signs in. The app passes a getter returning that client to `configureData`. Screens use the package's query options with a `QueryClient` set to the same defaults as the website (5-minute stale time, 30-minute cache, one retry). Refetch on app foreground replaces the website's no-refetch-on-focus rule.

Infinite lists use `useInfiniteQuery` over the same paged search functions, 24 per page, with page numbers derived from the existing `{ hits, totalHits, limit, offset }` shape. No new SQL.

### 3. NativeWind with a shared palette package

Styling uses NativeWind, so class names and token names match the website. The palette moves to a new `packages/tokens` (`@battlerapph/tokens`): plain TypeScript objects for the light and dark colour values, using the same names as `tokens.css` (`bg`, `surface`, `fg-muted`, `accent`, …). The app's Tailwind config reads them, switching between the two sets with the device colour scheme.

`tokens.css` stays the website's source for CSS. A test in `apps/web` parses its colour variables for both themes and checks they equal `@battlerapph/tokens`, so the two cannot drift. This avoids adding a code-generation step to the website's build.

*Alternatives:* generate `tokens.css` from the package (a new build step for the website, for a file that rarely changes). Tamagui (a new styling model to learn). Plain `StyleSheet` (nothing carries over, and it's slower to write).

*Check at start:* if NativeWind's Tailwind v4 support is not stable, use NativeWind with Tailwind v3 syntax in the app (only class names are shared, not config), or Uniwind.

### 4. Video: react-native-youtube-iframe behind the website's player shape

A `useBattlePlayer()` hook in the app wraps `react-native-youtube-iframe` and exposes the same shape as the website hook: `seekTo(seconds)`, `getCurrentTime()` and the play state. `getCurrentTime()` is asynchronous across the WebView bridge, so the hook polls it every 250 ms only while playing, and stores the time in a small store that only the lyrics list subscribes to. That keeps the rest of the screen from redrawing (spec: Smooth playback). The active-line, filter-skip and auto-scroll logic comes from `@battlerapph/data`'s lyric modules, as on the website.

*Fallback:* if the library is unmaintained or misbehaves on a current SDK, replace the hook's internals with a `react-native-webview` page that loads the IFrame API and posts the time back. Nothing outside the hook changes.

*Rejected:* native players (`expo-video`). Playing YouTube streams outside YouTube's player breaks YouTube's terms.

### 5. Battle screen layout

One screen: the player at a fixed 16:9 height, then a two-tab pager (Lyrics, Battle) with the scroll containers below the player. The settings sheet and annotation list use a bottom sheet. Landscape uses the player's full-screen mode, and leaving it restores the tab and position. Text size, view, emcee filter and rhyme highlights persist in AsyncStorage with the same keys and defaults as the website's watch storage.

### 6. App links

`apps/web` serves `/.well-known/apple-app-site-association` (no extension, `application/json`) and `/.well-known/assetlinks.json` as server routes. They list the team id and bundle id, and the Android package and signing-certificate SHA-256 fingerprint, all read from environment variables so no ids are hard-coded. Both routes and `/privacy` / `/terms` are added to the maintenance-mode exemptions and to the security-header rules without the HTML CSP. The app's `app.json` declares `associatedDomains` and Android `intentFilters` (`autoVerify`) for exactly the paths in the `mobile-app-links` spec.

### 7. Builds on the maintainer's Mac

```
push main (apps/mobile + [Unreleased])
  -> release-app.yml  (ubuntu)      tag app-vX.Y.Z, move notes
tag app-v*
  -> build-app.yml    (self-hosted, macOS)
       npm ci
       eas build --local -p ios     --profile production  -> app.ipa
       eas build --local -p android --profile production  -> app.aab
       fastlane pilot upload   (TestFlight, notes from CHANGELOG)
       fastlane supply --track internal (Play, notes from CHANGELOG)
       attach both files to the GitHub release
workflow_dispatch(version)
  -> promote-app.yml  (self-hosted, macOS)
       fastlane deliver --submit_for_review --automatic_release  (build = version)
       fastlane supply --track internal --track_promote_to production
```

- `eas build --local` uses no EAS build credits. It needs `EXPO_TOKEN`. Signing uses EAS-managed credentials (free) for iOS, plus the Android upload keystore.
- Store access uses an App Store Connect API key (`.p8`, no 2FA prompts) and a Play service-account JSON, both GitHub secrets.
- Version comes from the tag. Build numbers use EAS remote auto-increment so they always go up.
- `ITSAppUsesNonExemptEncryption: false` in `app.json` removes the export-compliance prompt.
- Turbo: `apps/mobile` has `typecheck`, `test` and `lint`, which run on the normal ubuntu CI. There is no `build` task, so `npm run build` never tries a native build.

### 8. Self-hosted runner safety

The two Mac workflows trigger only on `push: tags: ['app-v*']` and `workflow_dispatch`, with `runs-on: [self-hosted, macOS, battlerapph]`. The repository requires approval for workflows from outside contributors. The runner runs as a normal user account, and the workflows set `permissions` to the minimum (`contents: write` only for attaching release files). A check in `tools/src/workflow-checks/` fails `npm run test` if any workflow that targets the self-hosted label has a `pull_request` or `pull_request_target` trigger.

### 9. Tests

- `apps/mobile`: Jest with `jest-expo` and React Native Testing Library. It covers route-to-tab mapping (`/watch` opens Lyrics), deep-link parsing (`t`, `q`, `league`), the player hook's polling start and stop, and list paging. Lyric logic is already tested in `@battlerapph/data`.
- `apps/web`: route tests for `/privacy`, `/terms`, the `.well-known` routes and the maintenance exemptions, plus the token parity test.
- `tools`: the workflow trigger check, extending the existing release-workflow replay to `release-app.yml`.

## Risks / Trade-offs

- [Mac offline for over 24 hours means queued jobs expire] -> re-run the workflow from the tag, which is documented in `apps/mobile/CLAUDE.md`.
- [A self-hosted runner on a public repo] -> tag and dispatch triggers only, outside-contributor approval, a test that blocks PR triggers, and least-privilege tokens.
- [`react-native-youtube-iframe` maintenance] -> one hook boundary, with the WebView fallback described above.
- [Polling the time across the bridge costs battery] -> poll only while playing, at 250 ms, and only the lyrics list re-renders.
- [YouTube embed restrictions: some uploads disable embedding] -> same as the website. The player shows YouTube's own message, and a "Watch on YouTube" link is offered.
- [Store rejection for "minimum functionality" (thin web wrapper)] -> native navigation, synced lyrics, share and app links make this a real app rather than a wrapped website. Keep review notes ready that explain synced lyrics.
- [Play's 12-tester, 14-day closed test delays launch] -> start it with the first internal build, while iOS review proceeds.
- [Palette drift between web and app] -> the parity test.

## Migration Plan

1. Land `apps/web` changes first: `/privacy`, `/terms`, maintenance exemptions, `.well-known` routes (with placeholder ids until the store accounts exist), footer links and the token parity test. Deploy to staging, then production.
2. Add `packages/tokens` and `apps/mobile`. CI covers typecheck, test and lint.
3. Register the Mac as a runner, add secrets, and land the three workflows.
4. Create the store records by hand and do the first manual Play upload. Then tag `app-v0.1.0`.
5. Run the Play closed test. Promote when ready.

Rollback: the website parts are ordinary deploys. A bad app version is fixed by tagging a new one, or by halting a phased or staged rollout in the store consoles.

## Open Questions

- The exact Expo SDK and NativeWind versions. Pick the latest stable versions when work starts.
- App icon and splash artwork. Use the existing logo until a designed icon exists.
