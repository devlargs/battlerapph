# Design

## Context

`VITE_INDEXABLE=true` is set only on the production web service and already separates production from staging and local copies for search engines. `VITE_GOOGLE_ANALYTICS_ID` is present in local `.env` files. The head renders an inline stub on the server; the script and page views are handled in the browser.

## Goals / Non-Goals

**Goals:** no analytics on staging or localhost, whatever id is configured.

**Non-Goals:** changing what is tracked in production, or the Content-Security-Policy.

## Decisions

- **Reuse the indexable setting** instead of a new variable or a list of hostnames. It fails safe: a copy without it has no analytics.
- **Check the hostname in the browser too**, for a production build run locally. The server does not check it, so the inline stub stays in that one case; it sends nothing by itself. Dropping it in the browser only would cause a hydration mismatch.

## Risks / Trade-offs

- [Production loses `VITE_INDEXABLE`] → analytics stops along with indexing; documented in `apps/web/CLAUDE.md`.
