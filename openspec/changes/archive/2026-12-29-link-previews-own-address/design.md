# Design

## Context

`seoHead` in `apps/web/src/lib/seo/head-tags.ts` builds both `<link rel=canonical>`
and `og:url` from `canonicalPath`. The watch page sets `canonicalPath` to the
battle page, so `og:url` points away from the watch page. Facebook-family
scrapers treat `og:url` as the object's address and fetch that page instead.
The root route only emits `og:site_name`, `og:type` and `twitter:card`, so
pages without `pageHead` (account pages, not-found) have no preview title or
image.

## Goals / Non-Goals

**Goals:** shared links preview as the page that was shared; every page has a
preview title and image.

**Non-Goals:** changing canonical addresses, robots rules, or what search
engines index.

## Decisions

- Add an optional `sharePath` to `SeoInput`; `og:url` uses `sharePath ??
  canonicalPath`. Only the watch page sets it. Alternative (always use the
  request URL) was rejected: it would put tracking or default search settings
  into previews and break preview caching per address.
- A `basicHead(title, description?)` helper returns title, `og:title`,
  `twitter:title`, description and the default image with its size. Account
  pages and the not-found head use it. The root route adds `og:title`,
  `og:description`, `og:image` and `twitter:image` defaults (no size, so a
  child page's own image never inherits the default's size); child routes
  override them by name.

## Risks / Trade-offs

- [Facebook keeps a cached scrape of watch links] → the cache refreshes on its
  own; a re-scrape in Facebook's Sharing Debugger refreshes it at once.
