# Design

## Context

Maintenance mode is a redirect thrown by the root route. List loaders use `prefetchForSsr`, which swallows errors so that optional parts cannot break a page. Nitro's cache stores only 200, 203, 301 and 308 answers, so a 500 or 503 is never stored; the fault is failed lists being sent as 200.

## Goals / Non-Goals

**Goals:** correct status codes for maintenance and failures; one crawl control per page.

**Non-Goals:** failing a page because a secondary part (letter links, an emcee's battle list) could not be read; a new build flag for `/debug`.

## Decisions

- **The request middleware answers during maintenance**, before routing, with the notice as plain HTML plus the site's stylesheet. Rendering it through the router at another page's address would run that page's loaders or mismatch on hydration. The notice needs no script except the theme one, so it also works when the app does not.
- **In-app navigation reloads.** A visitor on `/privacy` who follows a link home gets a full page load, so the server gives the 503.
- **`robots.txt` and sitemaps stay readable in maintenance.** A 503 on `robots.txt` makes crawlers stop entirely. They are not redirected today either.
- **No `noindex` on the notice.** It is now served on real addresses, and a 503 is never indexed.
- **`Retry-After` is one hour**, `Cache-Control: no-store`.
- **`/debug` is development only.** A flag would be one more variable to set wrongly.
- **`requireForSsr` next to `prefetchForSsr`.** It lets the main list's error through on the server, so the route shows the error page with 500. In the browser it behaves the same as `prefetchForSsr`.
- **Any answer of 500 or above carries `no-store`**, so nothing in front of the site keeps it.
- **A failed render becomes 500.** A component that throws while rendering is caught by React's boundary, so the page went out as 200 with an empty body and was stored for up to a day. The middleware reads the finished HTML and answers 500 when it holds React's failed-boundary marker; the body is still sent, so a browser retries the render. Pages are sent in one piece anyway because loaders are awaited, so reading the HTML first costs nothing noticeable.
- **HEAD keeps the status.** The compression middleware read the body before the status, which made uncached HEAD answers 200 whatever the page's status; it now reads the status first.
- **`web_sitemap_page` returns the video fields** for battles, joined only for the page's rows by primary key, so the sitemap stays inside the statement timeout. The video's description does not name the winner.

## Risks / Trade-offs

- [A Railway health check on a page would fail in maintenance] → None is configured on the production web service.
- [One failed search takes the home page to 500] → A cached copy keeps being served while a refresh fails; without one, an error page is more honest than an empty archive.

## Migration Plan

Apply the migration first (it only adds fields), then deploy the website. Rollback is reverting the website.
