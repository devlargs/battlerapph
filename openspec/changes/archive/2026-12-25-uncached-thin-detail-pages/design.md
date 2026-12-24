# Design

## Context

`requireForSsr` awaits a query on the server and only starts it in the browser. The three detail loaders also need the list's rows for the page's description and structured data, so they await it in both places and turn any failure into `[]`.

## Goals / Non-Goals

**Non-Goals:** changing which parts of the pages are optional, or the league page, whose tournaments the issue does not name.

## Decisions

- **One helper, `loadMainList`, next to `requireForSsr`.** It returns the rows, rethrows on the server and returns `[]` in the browser. Rethrowing reuses the existing path: error page, 500, `no-store`.
- **500 rather than 200 with `no-store`.** It matches list pages, and a search engine keeps its last good copy instead of storing a thin page.
- **The browser error comes from the component's own query.** The failed query holds no data, so the component asks again on mount, then shows the inline error. Failed counts read "-", as they do while loading, never 0.

## Risks / Trade-offs

- [Visitors get an error page where they used to get a partial page that repaired itself] → It has "Try again" and is never cached, so the next request renders afresh.
