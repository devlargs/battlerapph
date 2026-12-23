# Tasks

## 1. Database

- [ ] 1.1 Add a migration creating `public.web_top_contributors(p_limit int default 5)` as described in design.md (security definer, role `user` only, approved feedback then annotations then username, limit clamped 1..20), granted to `anon` and `authenticated`; add an index on `line_annotations (created_by)` if none exists
- [ ] 1.2 Add checks in `tools/src/migration-checks/web.mjs`: ordering and tie-break, pending/rejected feedback ignored, admins excluded, users with no contributions excluded, only username and counts returned, callable as `anon`
- [ ] 1.3 Add a `feat:` line under `## [Unreleased]` in `supabase/CHANGELOG.md`
- [ ] 1.4 Apply the migration to the remote project with `npx supabase db push` from `supabase/`

## 2. Data package

- [ ] 2.1 Add `fetchTopContributors(limit)` in `packages/data/src/queries/contributors.ts`, the `TopContributor` type and `topContributorsQueryOptions(limit)`; export them from the package index
- [ ] 2.2 Add a unit test for the row mapping in `packages/data/src/__tests__`

## 3. Website

- [ ] 3.1 Add a `useTopContributors` hook and prefetch `topContributorsQueryOptions(5)` in `apps/web/src/routes/_app/index.tsx`
- [ ] 3.2 In `apps/web/src/components/Home.tsx`, render the "Top contributors" band from the hook (rank, username, approved corrections, annotations), hidden when empty or on error, with the footer "Spot a wrong bar? Send a correction from the battle page."; it can sit alone until `home-supporters` lands beside it
- [ ] 3.3 Remove `TOP_CONTRIBUTORS` from `apps/web/src/data.ts` and `TopContributor` from `apps/web/src/types.ts`
- [ ] 3.4 Add a `feat:` line under `## [Unreleased]` in `apps/web/CHANGELOG.md`, e.g. "feat: the home page thanks the fans who sent the most accepted corrections"

## 4. Verify

- [ ] 4.1 Run `npm run typecheck` and `npm run test` from the root; both pass
- [ ] 4.2 Call the RPC against the remote project with the anon key and open the home page to confirm real usernames show
