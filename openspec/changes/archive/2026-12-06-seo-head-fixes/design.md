# Design

## Context

Head tags come from each route's `head` via `seoHead()` in `lib/seo/head-tags.ts`; the root route supplies site-wide defaults. Detail loaders throw `notFound()`, which TanStack Router renders with the default not-found component under the root, so only the root head (home title) applies. On the server the router runs `head` for each match in order, with all matches (and their status) already settled.

## Goals / Non-Goals

**Goals:** fix the five items in issue #6 with unit tests where the code lives in `lib/seo`.

**Non-Goals:** changing `<html lang>`; per-image dimensions for YouTube thumbnails (their size varies).

## Decisions

- **Watch canonical**: use `seo.canonicalPath` unchanged; keep `noindex`.
- **Not-found title**: the root `head` detects a not-found match (`match.status === 'notFound'` or the router's `_notFound` boundary flag, which also covers unknown addresses) through `matches`, returning a not-found title and `robots: noindex` (on a non-indexable copy the stricter site-wide `noindex, nofollow` stays). The not-found screen itself is unchanged. A helper `notFoundHead()` in `lib/seo/head-tags.ts` builds those tags so it is testable. Alternative — rendering `<title>` in the component — rejected: it would duplicate the root title tag.
- **Match-up**: compare the sorted, lower-cased emcee names with the names split from the battle name on " vs " (case-insensitive). Extracted as `matchupSuffix(name, emcees)` and unit-tested.
- **og:image dimensions**: `seoHead` adds `og:image:width`/`height` only when it falls back to `defaultOgImage()`, since that file is known to be 1200×630. The root head sets no `og:image`, so it needs no change.
- **Language**: `lang="fil"` on the transcript containers (battle page plain verse block and timed lines; watch page synced and plain lyrics views). Headings and controls stay English.

## Risks / Trade-offs

- [Round headings inside the timed-lines container inherit `fil`] → acceptable; they are short labels.
- [Router internals for not-found status could change on upgrade] → checked with a rendered-HTML curl during verification.
