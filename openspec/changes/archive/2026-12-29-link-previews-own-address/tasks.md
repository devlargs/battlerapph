# Tasks

## 1. Preview address

- [x] 1.1 Add `sharePath` to `SeoInput` and use it for `og:url` in `seoHead`
- [x] 1.2 Set the watch page's `sharePath` to `/battles/<slug>/watch`
- [x] 1.3 Cover both in `head-tags.test.ts`

## 2. Fallback preview tags

- [x] 2.1 Add `basicHead` and use it in the not-found head and account pages
- [x] 2.2 Add default preview title, description and image to the root head
- [x] 2.3 Test `basicHead` and `notFoundHead`

## 3. Verify

- [x] 3.1 Add a CHANGELOG line, run `npm run test` and `npm run typecheck`

## Workflow follow-up

- Archive the change, commit and push `staging`, merge into `main`, push `main`
