# Tasks

## 1. Head and structured data

- [ ] 1.1 Set the home title and a shared description naming "Battle Rap PH" and "Battle Rap Philippines" in `config/site.ts`; use them in `routes/_app/index.tsx` and the root default head (verify: build output / unit test of the strings)
- [ ] 1.2 Add `alternateName`, `description`, `areaServed` to `organizationJsonLd` and `alternateName`, `description`, `inLanguage` to `webSiteJsonLd`, with tests in `lib/seo/entity-json-ld.test.ts` (verify: `npm run test -w webapp`)

## 2. Home page copy

- [ ] 2.1 Add the brand intro band (H1 "Battle Rap PH" plus an intro sentence with live counts, no numbers when counts are missing) above the featured battle in `components/Home.tsx`, and change the featured match-up from `h1` to `h2` keeping its classes (verify: SSR HTML of `/` has one `<h1>`)
- [ ] 2.2 Name "Battle Rap Philippines" in the footer blurb in `components/AppShell.tsx` (verify: visible in footer)

## 3. Wrap-up

- [ ] 3.1 Add a CHANGELOG line, run `npm run test` and `npm run typecheck` from the root (verify: both pass)
