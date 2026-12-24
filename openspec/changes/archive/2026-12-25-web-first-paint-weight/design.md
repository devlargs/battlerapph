# Design

## Context

The entry chunk (`/assets/index-*.js`) holds, before minification: react-dom
537 KB, the whole `supabase-js` (auth 174 KB, realtime + phoenix 98 KB,
storage 43 KB, postgrest 32 KB), zod 146 KB, react-hook-form 86 KB, TanStack
router/query/seroval ~330 KB, tailwind-merge 60 KB, plus the auth forms,
contact form and omnisearch results. zod and react-hook-form are used only by
the login and signup forms; zod is also imported by `router.tsx` to switch on
`jitless` mode. `supabase-js` comes in because `services/supabase/client.ts`
imports `createClient` statically. Some lyric modules from `@battlerapph/data`
also land in the entry through route loaders.

## Goals / Non-Goals

**Goals:** entry under 150 KB gzipped; no Google Fonts requests; no layout
shift from the font swap; no CSP violations.

**Non-Goals:** subsetting beyond Google's `latin` subset; changing typography;
shrinking react-dom or the router.

## Decisions

- **Self-host `latin` subset `woff2` files** fetched once from Google Fonts
  into `apps/web/public/fonts/` (static, long-cached by Nitro's public assets),
  with `font-display: swap`. Latin covers Filipino text (ñ is in Latin-1).
  Preload only Barlow Condensed 700, the weight `.font-display` headlines use.
  Alternative `<link>` + preconnect keeps a third party and two hops; rejected.
- **Fallback faces in the token stacks.** `Barlow Condensed Fallback` and
  `Barlow Fallback` are `@font-face` rules on `local('Arial')` /
  `local('Arial Bold')` (regular and bold ranges) with `size-adjust` from the
  ratio of average glyph widths (uppercase for the display face, lowercase for
  body) and ascent/descent/line-gap overrides from the Barlow metrics divided
  by the size adjust. The names go into `packages/tokens` so the tokens stay the
  one place stacks are written; the mobile app ignores unknown names.
- **Async data client.** `DataConfig.getClient` returns
  `SupabaseClient | Promise<SupabaseClient>` and `client()` returns a promise;
  every caller in `packages/data` awaits it. `subscribeToAuth` stays
  synchronous for its callers and wires the listener once the client resolves,
  honouring an unsubscribe that comes first. The website's `getSupabase()`
  does `await import('@supabase/supabase-js')` and caches the promise, so
  `supabase-js` becomes its own chunk, fetched after hydration.
  Alternative: build a slimmer client from `postgrest-js` + `auth-js`; still
  needs auth in the entry and drifts from the mobile app. Rejected.
- **Lazy UI.** `React.lazy` for `AuthOverlay`, `ContactForm` and
  `OmnisearchResults`, mounted only once first needed (the auth overlay stays
  mounted after the first open so its close transition still runs). The zod
  `jitless` import moves into the auth forms so zod leaves the entry.
- **Lyric code.** After the above, inspect the entry with a one-off rollup
  module report; move whatever lyric code remains out (lazy import or route
  loader split).

## Risks / Trade-offs

- First press of Sign in waits for a chunk → small; chunk is cached afterwards.
- `client()` becoming async is a breaking change for any external caller →
  only `packages/data` calls it; tests updated.
- Fallback metrics are approximate where Arial is missing (Android) → the
  stack continues to the system sans; shift there is unchanged from today.
