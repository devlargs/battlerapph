# Tasks

## 1. Data

- [x] 1.1 Add a migration with `emceeSlugs` and `eventSlug` on battle rows, `locationSlug` and `locationName` on event rows; verify with checks in `web.mjs`, including the featured battle's event slug
- [x] 1.2 Add the fields to the search types in `packages/data`; verify with the typecheck
- [x] 1.3 Apply the migration to the hosted project; verify by calling the search functions with the public key

## 2. Website

- [x] 2.1 Link with the slug on the battle list, home page, league page and event list, and name the venue on event cards
- [x] 2.2 Redirect id addresses to the slug address; verify with `former-slug.test.ts`

## 3. Finish

- [x] 3.1 Check a running site: no id links in the HTML of `/`, `/battles`, `/events`, `/leagues/fliptop`, and `/emcees/<id>` answers 301
- [x] 3.2 Add changelog lines; verify root tests and typecheck pass
