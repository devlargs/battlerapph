# Proposal

## Why

The home page has a "Top contributors" list that is commented out because it reads made-up names and numbers from the placeholder array `TOP_CONTRIBUTORS` in `apps/web/src/data.ts`. The data it needs already exists in Supabase: signed-in fans send content feedback that admins approve (`feedbacks.status = 'approved'`, `created_by`) and write line annotations (`line_annotations.created_by`). Crediting them on the home page rewards the people who correct and explain the archive.

## What Changes

- New public read `web_top_contributors(p_limit)` in Supabase that ranks ordinary users (role `user`) by approved feedback count, then annotation count, and returns only their username and the two counts.
- `@battlerapph/data` gets a query and query option for it.
- The home page shows a "Top contributors" band with up to 5 people: rank, username, approved corrections and annotations written. The placeholder "upvotes" figure is dropped because there is no upvote data.
- The band's footer points people to the in-site feedback ("Spot a wrong bar? Send a correction from the battle page.") instead of "Email us".
- The band is hidden when nobody qualifies or the request fails.
- Removes `TOP_CONTRIBUTORS` and the `TopContributor` type from the web app's placeholder data.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: adds the "Top contributors" requirement.

## Impact

- `supabase/supabase/migrations`: one new migration (function + grant to `anon`, `authenticated`), a check in `tools/src/migration-checks/web.mjs`, a line in `supabase/CHANGELOG.md`.
- `packages/data`: new query, query option and type.
- `apps/web`: `Home.tsx`, home route loader (SSR prefetch), `data.ts`, `types.ts`, `CHANGELOG.md`.
- Privacy: only usernames are exposed, which are already public next to annotations.
