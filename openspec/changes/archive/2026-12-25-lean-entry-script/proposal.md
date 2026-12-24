# Proposal

## Why

The entry script is 152,473 bytes gzipped, at its 150 KB limit, and nothing checks it. Every page also downloads the Supabase client (48 KB compressed), even `/privacy` for a visitor who never signed in (issue #63).

## What Changes

- A check after the production build fails when the scripts every page loads first are over the limit. CI on `staging` runs it.
- The limit is stated in bytes: 150,000 gzipped.
- Titles, descriptions and structured data are built in the split route loaders, which hand finished text to `head()`.
- The toast library loads with the first message.
- The navigation bar is drawn with CSS, and `nprogress` is removed.
- The Supabase client is created on page load only when a session is stored or the visitor returns from a provider sign-in. Otherwise it starts when something needs it, or when another tab signs in.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `page-loading`: the entry script limit is in bytes and checked, and signed-out visits do not load the database client.
- `user-accounts`: a new requirement states that signing in and out reaches the other open tabs.

## Impact

- `apps/web`: routes, `lib/seo`, toasts, navigation bar, Supabase client setup, a build check script; `nprogress` and its types are removed.
- `.github/workflows/ci-staging.yml`: one new step.
- No change to page text, structured data, the database or the mobile app.
