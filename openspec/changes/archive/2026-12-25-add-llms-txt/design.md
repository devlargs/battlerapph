# Design

## Context

`robots.txt` and the sitemaps are server routes that build text from pure functions in `lib/seo`, with queries cached for an hour in `services/supabase/sitemap.ts`. Lists with a text query and the watch page are not server-rendered.

## Goals / Non-Goals

**Goals:** one file, small enough to read whole, whose every link answers with content in the server's HTML.

**Non-Goals:** listing every battle or emcee; the sitemaps do that.

## Decisions

- **A server route, not a file in `public/`.** Links must use the deployment's own site URL, and counts change as the archive grows. A static file would go stale unnoticed.
- **Reuse existing queries.** Site stats, leagues, tournaments, most viewed battles and emcees, years and letters all have a query already, so no migration is needed.
- **Each live part fails alone.** The guidance is useful without the database, so a failed query drops its section and the answer is still 200, but `no-store`, so a partial file is not kept. The sitemaps fail whole because a partial sitemap misleads; a partial guide does not.
- **No Nitro cache rule.** The queries are already cached in memory for an hour, and the response carries the same one-hour lifetime as `robots.txt`.
- **`text/plain`.** Browsers show it instead of downloading it, and the format does not name a type.
- **Served on copies that are not indexable too.** `robots.txt` already disallows everything there, and it lets the file be checked on staging.
- **Names are escaped.** Battle, emcee and tournament names come from the database, so Markdown link characters and line breaks in them are neutralised.

## Risks / Trade-offs

- [AI crawlers may ignore the file] → It costs little, and nothing else depends on it.
- [Guidance drifts from how pages behave] → `apps/web/CLAUDE.md` says to update it with the page.
