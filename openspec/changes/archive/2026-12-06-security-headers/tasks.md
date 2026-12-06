# Tasks

## 1. Web policy

- [x] 1.1 Add `src/lib/security-headers.ts` (CSP builder + static headers) with unit tests covering nonce, Supabase origin, fallback and the forbidden `'unsafe-inline'` in `script-src`; verify `npm run test -w webapp`
- [x] 1.2 Add `'/**'` static headers to `src/lib/route-rules.ts` and a route-rules test that every path still gets them; verify tests pass
- [x] 1.3 Add `src/start.ts` request middleware issuing the nonce and CSP header, pass the nonce to the router in `src/router.tsx`, and stamp it on the theme and GA inline scripts; verify typecheck
- [x] 1.4 Build and start the production server; verify with `curl -I` (also a second, cached request) that headers are present and the header nonce matches every inline script nonce in the HTML
- [x] 1.5 Open home, a battle, its watch mode and sign-in in a browser against the production build; verify no CSP violations in the console
- [x] 1.6 Add a CHANGELOG line and document the headers in `apps/web/CLAUDE.md`

## 2. Admin headers

- [x] 2.1 Add `apps/admin/Caddyfile.template` (Railpack default + headers); verify with local `caddy run` on `dist` that `/` and `/battles` return index.html with all headers
- [x] 2.2 Load the built admin through Caddy in a browser; verify no CSP violations on the sign-in screen
- [x] 2.3 Add a CHANGELOG line and document the file in `apps/admin/CLAUDE.md`

## 3. Integration

- [x] 3.1 Run `npm run typecheck`, `npm run test`, `npm run lint`, `npm run build` from the root; all pass

## Workflow follow-up

- Archive the change.
- After the user pushes `staging`, run `curl -I` against both staging domains.
