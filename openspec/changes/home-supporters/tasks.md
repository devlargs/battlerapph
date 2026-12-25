# Tasks

## 0. Before starting

- [x] 0.1 Get the archive's Ko-fi page URL from the owner: https://ko-fi.com/battlerapph

## 1. Database

- [ ] 1.1 Add a migration creating `public.supporters` with the columns, checks, index, `created_by`/`updated_by` triggers and RLS from design.md, and the `sup` id prefix
- [ ] 1.2 Add `tools/src/migration-checks/supporters.mjs`: anon sees only visible rows; role `user` cannot insert; admin can insert, update and hide but not delete; superadmin can delete; amount/currency pairing and length checks refuse bad rows
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Shared packages

- [ ] 2.1 Add `formatSupportAmount(amount, currency)` with tests in `packages/utils`
- [ ] 2.2 Add `fetchRecentSupporters(limit)`, the `Supporter` type and `recentSupportersQueryOptions(limit)` in `packages/data`, exported from the index, with a mapping test

## 3. Admin console

- [ ] 3.1 Add `apps/admin/src/api/supporters.ts` (list, create, update, set visibility, delete)
- [ ] 3.2 Add `apps/admin/src/pages/Supporters` (list newest first, add/edit form, hide/unhide, delete shown only to superadmins) and a navigation entry, following the Founders page
- [ ] 3.3 Add a `feat:` line under `## [Unreleased]` in `apps/admin/CHANGELOG.md`

## 4. Website

- [x] 4.1 Add the Ko-fi URL constant in `apps/web/src/config/site.ts` and use it in `AppShell.tsx`'s footer link
- [ ] 4.2 Add a `useRecentSupporters` hook and prefetch `recentSupportersQueryOptions(4)` in `apps/web/src/routes/_app/index.tsx`
- [ ] 4.3 Render the "Support the archive" panel in `Home.tsx` from real data, with the "Be the first to support the archive" empty state and the Ko-fi button
- [ ] 4.4 Remove `KOFI_DONORS` from `apps/web/src/data.ts` and `KofiDonor` from `apps/web/src/types.ts`
- [ ] 4.5 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: the home page thanks the people who support the archive on Ko-fi"

## 5. Verify

- [ ] 5.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 5.2 Add a supporter in the admin console against the remote project and confirm it shows on the home page, then hide it and confirm it disappears
