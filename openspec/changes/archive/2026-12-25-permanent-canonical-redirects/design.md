# Design

## Context

TanStack Start normalises `//path` itself and answers `Response.redirect(url, 308)`
with the URL it built from the proxied request, which Railway forwards as
plain http; this happens before Start's request middleware runs. The router's
own canonical-location check (trailing slash, search middlewares such as
`stripSearchParams`) throws `redirect({ href })` with the hard-coded default
307. Slugs come from `public.slugify` (lower-case `a-z0-9-`) and ids are
`<prefix>_<uuid>`, so no stored handle has a capital letter.

## Goals / Non-Goals

**Goals:** one permanent hop from any non-canonical page address; no http
downgrade; no change to files, assets or server calls.

**Non-Goals:** case-insensitive matching in SQL; changing the maintenance
redirect; DNS, Search Console and Bing setup (owner's accounts).

## Decisions

- **Nitro middleware, not Start request middleware.** It runs before Start,
  so it sees `//battles` before the 308, and it wraps every response so it
  can upgrade the router's 307. Lives next to the compression middleware.
- **Relative `Location`** for path fixes (`/battles`), so the browser keeps
  the scheme and host it used; no http downgrade behind the proxy. The www
  redirect is absolute with `https://`.
- **Lower-case the path instead of a migration.** All handles are lower
  case, so `/battles/Damsa-vs-Towpher` → `/battles/damsa-vs-towpher` finds the
  record; a SQL change would only add a second hop.
- **Upgrade only same-path 307s.** A 307 whose `Location` has the same path
  as the request (only the query differs) is the router dropping default
  search settings; it becomes 301. Redirects to another path (maintenance)
  stay 307.
- **Skip list:** paths under `/_serverFn`, `/assets/`, `/fonts/`,
  `/.well-known/`, and any path whose last segment contains a dot. Only GET
  and HEAD.
- Pure rules in `src/lib/canonical-address.ts` so Vitest covers them without
  the Nitro plugins.

## Risks / Trade-offs

- [A future page path with capitals] → none exist; a test lists the rule.
- [Slugs imported with capitals] → none today (checked against production);
  the import is the only path that keeps a supplied slug.
