# Proposal

## Why

Issue #51: switching maintenance mode on would tell search engines that every page moved to one page that asks not to be indexed. `robots.txt` blocks pages whose `noindex` it should let crawlers read, and advertises `/debug`, which is public. A local production build with the database unreachable also showed that the home page and the battles, emcees, events, venues and tournaments lists answer 200 with an empty list, which is then cached for 5 to 15 minutes, even after the database is back.

## What Changes

- Maintenance mode answers 503 with `Retry-After` on the requested address, showing the notice there, without a redirect.
- `robots.txt` names no path. `/account/settings` is kept out of search by its `noindex` alone.
- `/debug` exists only on a developer's machine; a production build answers 404.
- `/account/settings` is titled "Settings | Battle Rap PH".
- A list page (and the home page) whose main list cannot be read answers 500 and is not cached.
- The not-found and error pages also link to Tournaments.
- The battles sitemap describes each battle's video.

Already done and out of scope: `lastmod` for `/privacy` and `/terms` (#50), compressed sitemaps (response compression is in the code).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `maintenance-mode`: 503 on the requested address instead of a redirect.
- `seo-and-sitemap`: robots rules and battle videos in the sitemap.
- `site-navigation`: the error page covers list pages and is never cached; browse links on the not-found page; no debug page in production.
- `user-accounts`: the settings page title.

## Impact

- `apps/web`: request middleware, maintenance page, list route loaders, robots, sitemap, smoke test.
- `supabase`: one migration replacing `web_sitemap_page`, with a check.
- CI for `staging` keeps using the same smoke test.
- No new dependency or environment variable.
