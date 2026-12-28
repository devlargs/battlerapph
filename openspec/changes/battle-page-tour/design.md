# Design

## Context

The battle page is server-rendered and cached for an hour, its entry script has a size limit, and no new dependency may be added. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:** no effect on the served HTML or the first view's scripts; usable by keyboard and screen reader; works from 320 px up.

**Non-Goals:** a general tour framework for other pages.

## Decisions

- **Native modal `<dialog>`.** It gives focus trapping, Escape, focus return and an inert page without code. A hand-made overlay would need all four written; the existing Radix dialog locks scrolling, which the tour needs.
- **Spotlight by shadow.** One box over the highlighted part casts a page-sized shadow in the overlay colour. No cloning and no z-index changes on the page itself.
- **Parts are found by a `data-tour` attribute**, so the tour needs no refs through unrelated components, and a missing part simply drops its step.
- **Placement is a pure function** in `lib/`: below, right, above, left, whichever fits first, else docked at the bottom of the screen. It is tested without a browser.
- **Loaded on demand** once the page is ready and the browser says the tour is still wanted.
- **Two storages.** "Skip" is remembered in session storage, the permanent choice in local storage. When storage is blocked the tour stays closed, since it could not be dismissed for good.
- **Finishing counts as "do not show again".** Someone who has read every step gains nothing from a repeat.

## Risks / Trade-offs

- [The page moves while the tour is open, as reviews and the player load] → the spotlight is measured again on scroll, resize and page size changes.
- [The tour scrolls away from a shared lyric line] → it does not open when the address points to a part of the page.
