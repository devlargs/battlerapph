# Tasks

## 1. Database

- [ ] 1.1 Add a migration: `techniques.description` (≤ 500 chars), `public.trivia_entries` (`trv` ids) with checks, indexes, slug/former-slug/author/`touch_updated_at` triggers, the emcee-in-battle and `published_at` triggers, and RLS (published or admin read, admin write, superadmin delete); verify with 1.2
- [ ] 1.2 Add `tools/src/migration-checks/trivia.mjs`: admin creates, edits, publishes (date set once, kept on republish); anon sees published only; admin delete refused, superadmin delete works; blank and over-long fields refused; emcee not in battle refused; battle/emcee delete clears links; technique in use cannot be deleted; slug and former slug set; `npm run test` passes
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply to the remote project with `npx supabase db push` from `supabase/`; confirm `trivia_entries` exists via the REST API

## 2. Shared data package

- [ ] 2.1 Add `fetchTriviaList`, `fetchTriviaEntry`, `fetchTriviaTypes`, their query options and types in `packages/data`, with tests for paging, the type filter (unknown type = no filter) and not-found

## 3. Website

- [ ] 3.1 Add the `/trivia` route: filter by `type` with the technique description, 20 per page, empty state, list-page metadata and indexing; check in the dev server
- [ ] 3.2 Add the `/trivia/$slug` route: quote, explanation with line breaks, figure-of-speech link, battle/emcee/round links, former-slug redirect, 404 for missing or draft, article structured data with breadcrumbs; check in the dev server
- [ ] 3.3 Add Trivia to the header (active on `/trivia/*`) and footer, with a test for the active state
- [ ] 3.4 Add the trivia sitemap and the `/trivia` page to the pages sitemap, drafts excluded, with sitemap tests
- [ ] 3.5 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`

## 4. Admin

- [ ] 4.1 Add the description field (≤ 500 chars) to the Techniques form
- [ ] 4.2 Add the Trivia page: list (title, figure of speech, status, updated; search and sort), create/edit form with battle search, emcee options from the battle, positive round, Publish/Unpublish from list and form; add it to the admin nav; with tests for form validation
- [ ] 4.3 Add a `feat:` line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 5. Verify

- [ ] 5.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 5.2 Against the remote project: create a draft in admin, confirm `/trivia` does not show it, publish it, confirm the list, filter, entry page and sitemap show it, unpublish and confirm 404
