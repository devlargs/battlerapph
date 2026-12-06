# Tasks

Prerequisite: `shared-data-package` is archived and `@battlerapph/data` is in use by the website.

## 1. Website: legal pages and maintenance exemptions

- [ ] 1.1 Add `/privacy` and `/terms` routes rendering the policy and terms inside the site layout, with titles; the privacy text states that the app collects no analytics. Verify with a route test that both return 200 and show their headings.
- [ ] 1.2 Change the footer's Terms and Privacy buttons to links to the new pages and drop their dialogs. Verify with a test that clicking Privacy navigates to `/privacy` and Submissions still opens its dialog.
- [ ] 1.3 Add `/privacy` and `/terms` to the static pages sitemap. Verify the sitemap test lists both.
- [ ] 1.4 Exempt `/privacy`, `/terms` and `/.well-known/*` from the maintenance redirect. Verify with tests that `/battles` still redirects and the exempt paths do not, with maintenance on.
- [ ] 1.5 Add `apps/web/CHANGELOG.md` `[Unreleased]` lines, update `openspec/specs` via the deltas, and confirm `npm run test` and `npm run typecheck` pass.

## 2. Shared palette

- [ ] 2.1 Create `packages/tokens` (`@battlerapph/tokens`, source-only like `packages/utils`) exporting light and dark colour objects with the names used in `apps/web/src/styles/tokens.css`. Verify `npx turbo run typecheck --filter=@battlerapph/tokens` passes.
- [ ] 2.2 Add a test in `apps/web` that parses `tokens.css` colour variables for both themes and compares them to `@battlerapph/tokens`. Verify it passes, and fails when one value is changed by hand.
- [ ] 2.3 Add `packages/tokens/CLAUDE.md`, list the package in the root `CLAUDE.md`, and add `/packages/tokens/**` to the web services' Railway watch paths (note the manual Railway step in the commit's changelog line).

## 3. App scaffold

- [ ] 3.1 Create `apps/mobile` (package `battlerapph-mobile`) with the latest stable Expo SDK, expo-router and TypeScript; name "Battle Rap PH", ids `com.battlerapph.app`. Verify `npx expo start` opens the starter screen in the iOS simulator and an Android emulator.
- [ ] 3.2 Configure Metro for the npm workspace so `@battlerapph/data`, `@battlerapph/utils` and `@battlerapph/tokens` resolve. Verify a screen importing one helper from each renders.
- [ ] 3.3 Add NativeWind with the shared palette and device colour scheme. Verify a test screen switches colours when the simulator toggles dark mode.
- [ ] 3.4 Add `typecheck`, `test` (jest-expo) and `lint` scripts so turbo picks them up, with no `build` task. Verify `npm run typecheck`, `npm run test` and `npm run lint` from the root include the app and pass.
- [ ] 3.5 Add `.env.example` with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `apps/mobile/CLAUDE.md` (commands, layout, release flow), `apps/mobile/CHANGELOG.md` with `## [Unreleased]`, and the app in the root `CLAUDE.md` tables. Verify the documented commands run as written.

## 4. Data and navigation shell

- [ ] 4.1 Create the Supabase client from the `EXPO_PUBLIC_*` values, call `configureData`, and set up a `QueryClient` with the website's defaults and refetch on foreground. Verify with a test that a query from `@battlerapph/data` resolves against a mocked client.
- [ ] 4.2 Build the bottom tabs (Home, Battles, Emcees, Events, More) and the More list (Locations, Stats, About, Submissions, Terms, Privacy), with tap-active-tab-to-top. Verify with a navigation test and on both simulators.
- [ ] 4.3 Add the shared "Page not found" and "Something went wrong" / "Try again" screens with no error details shown. Verify with tests for an unknown id and a failing query.
- [ ] 4.4 Add the full-screen search with the 300 ms debounce and grouped results. Verify with a test that a blank query sends nothing and that a verse result routes to the battle's Lyrics tab at its time.

## 5. Browse screens

- [ ] 5.1 Home screen with all website sections. Verify against the website's home page on staging data.
- [ ] 5.2 Battle, emcee and event lists with search, sorts, filters, infinite scroll and pull to refresh. Verify with tests that a new query restarts from page 1 and that scrolling loads page 2, and that "No battles match" with "Clear filter" appears on empty results.
- [ ] 5.3 Emcee and event detail screens. Verify the emcee league filter and sorts with tests, and compare one emcee and one event against the website.
- [ ] 5.4 Venue list with region chips and venue detail with "Open in Maps". Verify on both simulators that the maps app opens.
- [ ] 5.5 Stats screen with the seven leaderboards; line entries open the battle screen's Lyrics tab at the line. Verify with a routing test.
- [ ] 5.6 Share on battle, emcee, event and venue screens with the `battlerapph.com` address. Verify the share sheet shows the right URL on both simulators.

## 6. Battle screen

- [ ] 6.1 `useBattlePlayer()` wrapping react-native-youtube-iframe with `seekTo`, `getCurrentTime` and play state, polling every 250 ms only while playing into a time store. Verify with tests that polling starts on play and stops on pause and unmount.
- [ ] 6.2 Battle screen with the pinned player, "No video linked", and the Lyrics and Battle tabs; `/battles/[id]` opens Battle and `/battles/[id]/watch` opens Lyrics; `t` and line links seek. Verify with route tests and on a device that switching tabs keeps playback going.
- [ ] 6.3 Battle tab: header, emcees, judges ("No official decision recorded"), more from the event. Verify against the website's battle page for one battle.
- [ ] 6.4 Lyrics tab: synced highlight, centring, the 2.5 s scroll pause, tap to seek and play, plain view, "No synced lyrics for watch mode yet." Verify on a device with a long battle that only the lyrics redraw while playing.
- [ ] 6.5 Settings sheet (view, emcee filter with playback skip, rhyme highlights, text size 85-160%) persisted in AsyncStorage. Verify with tests that choices survive a restart and that the filter skips other emcees.
- [ ] 6.6 Verse group cards, reference chips and the read-only annotation list. Verify on a battle that has all three.
- [ ] 6.7 Landscape full screen that returns to the same tab and position. Verify on both platforms.

## 7. App links

- [ ] 7.1 Serve `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` from `apps/web` as JSON with ids from environment variables and the paths in `mobile-app-links`; add the variables to `.env.example`. Verify with route tests for status, content type, no redirect and the path list.
- [ ] 7.2 Declare `associatedDomains` and Android intent filters in `app.json` for exactly those paths, and map query parameters (`t`, `q`, `sort`, `league`) into screens. Verify with deep-link parsing tests, and with `xcrun simctl openurl` / `adb shell am start` on simulators.

## 8. Release pipeline

- [ ] 8.1 Add `release-app.yml` (tags `app-v*` from `apps/mobile/CHANGELOG.md`, same pattern and concurrency as the other release workflows) and extend `tools/src/workflow-checks/release.test.mjs` to replay it. Verify `npm run test` passes.
- [ ] 8.2 Add a workflow check that fails when any workflow using the self-hosted label has a `pull_request` or `pull_request_target` trigger. Verify it fails on a fixture that has one and passes on the real workflows.
- [ ] 8.3 Add `eas.json` (production profile, remote auto-increment build numbers), `ITSAppUsesNonExemptEncryption: false`, and a fastlane setup that reads notes from the changelog. Verify `eas build --local -p ios` and `-p android` succeed by hand on the Mac.
- [ ] 8.4 Add `build-app.yml` and `promote-app.yml` on `[self-hosted, macOS, battlerapph]` with tag and dispatch triggers only and minimal permissions; add both to `report-workflow-failures.yml`. Verify a dry run via `workflow_dispatch` on a test tag builds both files.
- [ ] 8.5 Document runner setup, secrets (`EXPO_TOKEN`, App Store Connect API key, Play service account, Android keystore) and the manual first-release steps in `apps/mobile/CLAUDE.md`, and store the values in `devlargs/battlerapph-env`. Verify by following the document from a clean runner registration.

## 9. First release (integration)

- [ ] 9.1 Turn on "require approval for outside contributors" in the repository settings, and register the Mac runner with the `battlerapph` label. Verify a test dispatch picks up on the Mac.
- [ ] 9.2 Create the App Store Connect and Play Console records, fill in privacy ("no data collected"), age and content ratings and data safety, with the `/privacy` URL. Do the first Play upload by hand. Verify both consoles show the app in draft.
- [ ] 9.3 Tag `app-v0.1.0` and confirm it appears in TestFlight and Play internal testing with its notes; install from both and run through every spec scenario on real devices.
- [ ] 9.4 Start the Play closed test (12+ testers, 14 days) and confirm app links open the app on both platforms from a chat app.
- [ ] 9.5 Run promote for the first version once the closed test allows it, and confirm App Store review submission and Play production rollout.

## Workflow follow-up

- Archive the change once the app is live in both stores.
- Then pick up `apple-sign-in` and `account-deletion`, followed by `mobile-app-accounts`.
