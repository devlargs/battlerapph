# Proposal

## Why

On battlerapph.com the headline font arrives through a four-hop chain
(page, our stylesheet, Google's stylesheet, font files on a third host) and
moves the layout when it swaps in. Every page, including `/privacy`, also
downloads a single 926 KB (278 KB gzipped) entry script holding the Supabase
client, zod, the auth dialogs, the contact form and the search results.
Both delay LCP and INP on every page (issue #35).

## What Changes

- The two Barlow families are served from the site itself as `woff2`
  (SIL Open Font License, no npm package, no environment variable), with
  `@font-face` rules in the site stylesheet; the headline weight is preloaded.
- Metric-matched fallback faces (`size-adjust`, `ascent-override`,
  `descent-override`, `line-gap-override`) sit after each Barlow family in
  the token font stacks, so the swap does not move text.
- `fonts.googleapis.com` and `fonts.gstatic.com` leave the CSP.
- The Supabase client is created on demand: the data layer accepts a client
  getter that returns a promise, and the website imports `supabase-js` only
  when the first query, auth check or write runs.
- The sign-in dialog (and its form library and zod schemas), the contact form
  and the omnisearch results panel load when first opened.
- Lyric and player code stays out of the entry chunk and out of legal and
  list pages.

## Capabilities

### New Capabilities
- `page-loading`: what the public site downloads before and during first
  paint: self-hosted fonts with a stable swap, the entry script budget, and
  which code each kind of page loads.

### Modified Capabilities
- `security-headers`: the site CSP allows styles and fonts from its own
  origin only.

## Impact

- `apps/web`: `src/styles.css`, `public/fonts/*`, `src/routes/__root.tsx`,
  `src/lib/security-headers.ts`, `src/services/supabase/client.ts`,
  `src/components/AppShell.tsx`, `src/components/Navigation.tsx`,
  `src/router.tsx`, auth forms.
- `packages/data`: `client()` becomes async; `DataConfig.getClient` may
  return a promise (the mobile app's synchronous getter keeps working).
- `packages/tokens`: display and body stacks gain the fallback face names;
  `tokens.css` and `tokens.json` regenerate.
- No new dependency, no new environment variable.
