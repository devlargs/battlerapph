# Tasks

## 1. SEO helpers

- [x] 1.1 Compare the match-up by emcee set in `battle-seo.ts`; test in `lib/seo/battle-seo.test.ts` fails before, passes after
- [x] 1.2 Add `og:image:width`/`height` for the default image in `seoHead` and a `notFoundHead()` helper; test in `lib/seo/head-tags.test.ts`

## 2. Routes and components

- [x] 2.1 Watch page canonical points at the battle page; verified by curl of the rendered HTML
- [x] 2.2 Root not-found component and head give "Not found | Battle Rap PH" + `noindex`; verified by curl of `/battles/does-not-exist` (404)
- [x] 2.3 Mark transcript containers `lang="fil"` on battle and watch pages; verified in rendered HTML

## 3. Verification

- [x] 3.1 `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build` pass at the root; CHANGELOG entry added

## Workflow follow-up

- Archive the change, commit to `staging` with "fixes #6"
