# Tasks

## 1. Address rules

- [ ] 1.1 Add `canonicalRedirect` and `permanentSearchCleanup` in `apps/web/src/lib/canonical-address.ts` with Vitest cases for www, trailing slash, capitals, repeated slashes, files/assets/server calls, and same-path vs other-path 307s; verify `npx vitest run src/lib/canonical-address.test.ts` passes

## 2. Wiring

- [ ] 2.1 Add the Nitro middleware `apps/web/src/server/canonical-address.ts` and register it before compression in `vite.config.ts`; verify with a production build and `curl -I` against the local server for `/battles/`, `//battles`, `/Battles`, `/battles?page=1`
- [ ] 2.2 Add the CHANGELOG line; verify `npm run test` and `npm run typecheck` pass at the root

## 3. Hosting

- [ ] 3.1 Add `www.battlerapph.com` to the production `web` service on Railway (or report why not) and note the DNS record the owner must add

## Workflow follow-up

- Owner: add the DNS record, verify the domain in Google Search Console and Bing Webmaster Tools, submit `https://battlerapph.com/sitemap.xml`.
- Archive the change.
