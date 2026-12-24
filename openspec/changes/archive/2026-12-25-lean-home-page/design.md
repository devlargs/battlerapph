# Design

## Context

The route loader and the component must build identical query options, or the browser downloads the data again. `web_search_emcees` ranks every match before paging, so a picture filter belongs in its `scored` step.

## Goals / Non-Goals

**Non-Goals:** changing the mobile home screen, or the fields of search hits used elsewhere.

## Decisions

- **A `p_with_picture` argument on `web_search_emcees`, default false.** A separate home function would copy the view ranking. "Has a picture" means the hit's own `imageSource` is not blank, the rule the browser applied. Every existing named-argument call keeps working.
- **Drop and recreate the function.** `create or replace` with a new argument would leave two overloads and make short calls ambiguous. The migration runs in one transaction.
- **The roster keeps five fields per emcee** (id, alias, slug, picture, small copy), cut in the data layer. With whole hits the page measured 35.1 KB, just over the budget. Cutting on the server keeps them out of the HTML without a second database function.
- **The searches are defined once in `apps/web/src/lib/home-searches.ts`** and used by both the loader and the component.
- **Limits are part of the query keys, and the roster has its own key**, so a short home list is never shown on `/battles` or `/events`.
- **Preload 800 on the home route, keeping 700 from the root.** The logo and featured battle also use 800, and the page's smaller headings use 700. Changing the headline to 700 would alter the design and still leave 800 late for the other two.

## Risks / Trade-offs

- [Opening `/battles` from the home page no longer reuses the home list] → One request for the list, as from any other page.
- [New website code against the old function would lose the roster] → The migration is applied before the code is pushed.
