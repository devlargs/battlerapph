# Design

## Context

`useMyFeedback` keeps an accumulating `items` array and appends the next 20 on "Load more". `fetchMyFeedback({ status, offset, limit })` and `web_my_feedback` already return one page plus `totalCount`, so paging is a web-only change. The site already has a pagination bar (`components/ui/Pagination.tsx`) used by the Battles, Emcees and Events lists; it takes a `renderLink(page, children)` so the caller decides what a page control is.

## Goals / Non-Goals

**Goals:** page-by-page browsing with the same bar the rest of the site uses; filter resets to page 1.

**Non-Goals:** keeping the page in the URL (the settings page has no list search params and the section sits below account fields); jump-to-page or numbered page links.

## Decisions

- **Page lives in hook state, not the URL.** The list is private to the signed-in user, never shared or indexed, and the settings page carries other forms; a `?page=` there would be noise. Alternative (search param like Battles) rejected for that reason.
- **Reuse `Pagination` with buttons.** `renderLink` returns a `<button type="button">` wrapping the given child, so the look matches the browse pages exactly. No new component.
- **Scroll the section head into view on page change** (instant when `prefers-reduced-motion`), and move focus to the list heading, so keyboard and screen-reader users land at the new page's start instead of staying on the Next button at the bottom.
- **Withdraw under a filter refetches the current page** rather than splicing locally, so the page refills from the next one. If the refetch returns an empty page past the end, step back to the last page. Under "All" the item only changes status in place, as today.
- **Keep the previous page visible while the next one loads**, with the bar's controls disabled, to avoid the list collapsing to a spinner and the page jumping.

## Risks / Trade-offs

- [Items shift between pages when new feedback arrives or is withdrawn elsewhere] → acceptable; ordering is newest first and the total updates on every fetch.
