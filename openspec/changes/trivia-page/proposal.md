# Proposal

## Why

Battle rap lines are dense with wordplay, metaphors, double meanings and other figures of speech that many viewers miss. A trivia page lets admins publish short, curated explainers of these devices, each with a real example from a battle, so visitors learn to hear what emcees are doing. This is a planned future feature; nothing exists for it yet.

## What Changes

- New trivia entries managed by admins: a title, a figure of speech (chosen from the existing Techniques catalog, e.g. Wordplay, Metaphor, Simile, Double meaning), the example text, a plain-language explanation, and optionally the battle, emcee and round it comes from. Entries are drafts until published.
- Techniques gain an optional short description ("A metaphor says one thing *is* another…"), edited on the admin Techniques page, so the trivia page can teach what each device is.
- New public page `/trivia`: published entries newest first, filterable by figure of speech (the filter shows the technique's description), paged 20 at a time.
- New public page `/trivia/<slug>`: one entry with its example, explanation, figure of speech and a link to the source battle (and emcee) when set.
- A Trivia link in the header and footer, the trivia pages in the sitemap, and article structured data on entry pages.
- New admin "Trivia" page to list, search, create, edit, publish/unpublish and delete entries.
- **Not included:** visitor-submitted trivia, quizzes or scoring, comments/likes, linking to an exact lyric line in watch mode (the battle link opens the battle page), and showing trivia on battle or emcee pages.

## Capabilities

### New Capabilities

- `trivia`: what a trivia entry holds, who may read and write it, publishing, the public list and entry pages, and the admin page.

### Modified Capabilities

- `catalog-management`: techniques get an optional description.
- `site-navigation`: header and footer link to Trivia.
- `seo-and-sitemap`: trivia pages in the sitemap; article structured data on entry pages.

## Impact

- `supabase/`: one migration (`trivia_entries` table with `trv` ids and slugs, RLS, `techniques.description`), a migration check in `tools/src/migration-checks/`, `supabase/CHANGELOG.md`.
- `packages/data`: trivia list/detail queries, query options and types.
- `apps/web`: `/trivia` and `/trivia/$slug` routes, header/footer links, sitemap, `CHANGELOG.md`.
- `apps/admin`: Trivia list and form page, description field on Techniques, `CHANGELOG.md`.
- No new third-party dependencies or environment variables.
