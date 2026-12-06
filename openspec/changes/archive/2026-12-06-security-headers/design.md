# Design

## Context

- Web is TanStack Start on Nitro. Nitro `routeRules` already set caching
  (`swr`) per path. TanStack Router renders inline hydration scripts and
  supports `router.options.ssr.nonce`: it stamps the nonce on its own
  scripts and on `HeadContent` assets, emits `<meta property="csp-nonce">`,
  and the client reads that meta back on hydration.
- The root document renders two inline scripts of its own: the theme
  bootstrap and the Google Analytics bootstrap. JSON-LD `<script
  type="application/ld+json">` blocks are data, which CSP does not govern.
- Admin is a Vite SPA that Railway's Railpack serves with Caddy. Railpack
  uses a `Caddyfile.template` (or `Caddyfile`) at the app root instead of
  its default template, rendering `{{.DIST_DIR}}` and `{{.IndexFallback}}`.

## Goals / Non-Goals

**Goals:** strict script policy on web (nonce, no `'unsafe-inline'`), static
hardening headers on both apps, no change in behaviour.

**Non-Goals:** `require-trusted-types-for`, CSP reporting endpoint, nonce on
inline styles (`style-src 'unsafe-inline'` stays: React style attributes,
toasts and Mantine need it, and style injection cannot read localStorage).

## Decisions

1. **Nonce via a global request middleware.** `src/start.ts` registers a
   `createMiddleware()` request middleware that makes a random nonce, passes
   it as `context.nonce`, and sets the CSP header on the returned response.
   `getRouter()` reads it on the server through `getGlobalStartContext()`
   (wrapped in `createIsomorphicFn`, so the client bundle gets nothing and
   the router's own meta lookup supplies it on hydration). The root document
   reads `useRouter().options.ssr?.nonce` for its two inline scripts.
   Alternative: hashes. Rejected because the framework's dehydration
   scripts carry per-page data, so they cannot be hashed.
2. **Header and body stay matched under SWR caching.** Nitro's cache
   (ocache) stores the response headers with the body, so a cached page is
   served with the CSP header carrying the nonce in that HTML. The nonce is
   therefore reused for the cache window (up to 15 minutes on a path).
   Accepted: React escapes all text, so an attacker can only reach the page
   through `dangerouslySetInnerHTML`, which inserts on the client via
   innerHTML (scripts inserted that way never run) or through SSR'd verse
   HTML that only admins can write. A per-request nonce would need caching
   turned off.
3. **Policy built by a pure function** in `src/lib/security-headers.ts`
   (`contentSecurityPolicy({ nonce, supabaseUrl })`, `securityHeaders`),
   unit tested. Supabase origin comes from `VITE_SUPABASE_URL`; when unset,
   `https://*.supabase.co` is allowed instead.
4. **Static headers via route rules** `'/**': { headers }`. Nitro merges
   matching rules, so `/account/**` keeps its `cache-control` too.
5. **No CSP in `vite dev`.** The dev server injects inline HMR scripts and
   websocket connections; the middleware skips CSP when
   `import.meta.env.DEV`. Production is verified with `npm run build && npm
   run start`.
6. **Admin: `Caddyfile.template`** that copies Railpack's default (health
   route, file server, compression, `try_files` with index fallback) and
   adds a `header` block. `connect-src 'self' https: wss:` because
   `resolveImageColumns` downloads arbitrary pasted links; `img-src` allows
   `blob:` for picked-file previews. Alternative `<meta>` CSP rejected: it
   cannot carry `frame-ancestors`, HSTS or `nosniff`.

## Risks / Trade-offs

- [A third-party script loads from a host we did not list] → console
  violation, feature breaks. Mitigation: hosts taken from the code (GA, YouTube
  iframe API and player, Maps embed); checked in a production build in a
  browser.
- [Railpack changes its template variables] → admin build fails. Mitigation:
  only `{{.DIST_DIR}}` is used; deploy logs say "Using custom Caddyfile".
- [HSTS `includeSubDomains` on a shared parent domain] → no effect on
  `*.up.railway.app` (public suffix); on a custom domain every subdomain must
  speak https, which Railway does.

## Migration Plan

Ship with the next staging deploy and check `curl -I` on both staging
domains. Rollback: revert the commit.
