# Tasks

## 1. Fonts

- [x] 1.1 Download the `latin` `woff2` files for Barlow Condensed 500/600/700/800 and Barlow 400/500/600/700/400-italic into `apps/web/public/fonts/` with the OFL licence text
- [x] 1.2 Replace the Google Fonts `@import` in `apps/web/src/styles.css` with `@font-face` rules (`font-display: swap`)
- [x] 1.3 Measure Barlow and Arial metrics and add the `Barlow Condensed Fallback` and `Barlow Fallback` faces
- [x] 1.4 Add the fallback names to the display and body stacks in `packages/tokens/src/scale.ts`; regenerate `tokens.css` and `tokens.json`
- [x] 1.5 Preload Barlow Condensed 700 from `__root.tsx`
- [x] 1.6 Drop the Google Fonts hosts from `contentSecurityPolicy()` and update its test

## 2. Supabase on demand

- [x] 2.1 Make `DataConfig.getClient` accept a promise and `client()` async; await it in every query; keep `subscribeToAuth` synchronous
- [x] 2.2 Update `packages/data` tests for the async client
- [x] 2.3 Import `supabase-js` dynamically in `apps/web/src/services/supabase/client.ts`

## 3. Lazy UI

- [x] 3.1 Lazy-load `AuthOverlay` and `ContactForm` in `AppShell.tsx`
- [x] 3.2 Lazy-load the omnisearch results panel in `Navigation.tsx`
- [x] 3.3 Move the zod `jitless` import from `router.tsx` into the auth forms

## 4. Verify

- [x] 4.1 Build with a module report; move remaining lyric/player code out of the entry; confirm the entry is under 150 KB gzipped
- [x] 4.2 Confirm `/privacy` requests no lyric or player chunk
- [x] 4.3 Run a production build in a browser: no Google Fonts requests, no CSP violations, sign-in, contact form and search still work
- [x] 4.4 CHANGELOG entries for web (and tokens/data if they keep one); `npm run test` and `npm run typecheck` pass
