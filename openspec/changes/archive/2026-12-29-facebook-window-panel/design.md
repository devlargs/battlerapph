# Design

## Context

The frame is another site's page: the browser cannot read what is in it, it reports no height, and its `load` event fires for all three answers. The parameters tried (`tabs`, `small_header`, width, the numeric profile address, the mobile address) do not change which answer a page gets.

The three answers do differ in the HTML Facebook's server returns, for a plain request without cookies, in about 0.3 seconds.

## Goals / Non-Goals

**Goals:** a visitor never sees the cut-off strip or a blank frame; pages with a full card keep it.

**Non-Goals:** rebuilding Facebook's card from its data.

## Decisions

- **Ask from the site's server when the window opens.** `GET /social/facebook?page=<address>` answers `{ "framed": true | false }`. The browser cannot ask Facebook itself (no CORS). A stored flag per profile was considered: it needs a migration, a script run by hand, and goes stale when a page changes.
- **When in doubt, the panel.** A failed, slow (4 seconds) or unrecognised answer counts as not framed. The worst case is a tidy panel for a page that could have been framed.
- **The server only ever asks Facebook's page frame.** The address goes through the same parser the window uses, and anything that is not a Facebook page answers 400. Redirects are not followed.
- **Answers are kept for a day by browsers**, failures are not kept.
- **The loading state is as tall as the panel**, and the window grows only when there is a card to show.

## Risks / Trade-offs

- [Facebook refuses requests from the hosting provider, or changes its HTML] → every Facebook link shows the panel; nothing looks broken. Check FlipTop (panel) and Motus (card) on staging after the deploy.
- [The answer adds about 0.3 seconds before the card loads] → the window opens at once and says it is loading.
