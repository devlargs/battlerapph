# Proposal

## Why

On `/battles`, `/emcees` and `/locations` the largest thing on a phone's first screen is the first card's picture, and it is lazy-loaded, so the browser waits for layout before asking for it. Lighthouse measures LCP at 3.4 to 4.4 s there, against Google's 2.5 s limit; loading that picture eagerly with high priority halves LCP in a throttled test (issue #54).

## What Changes

- The first card picture on the battle, emcee and venue lists loads eagerly with `fetchpriority="high"`.
- The rest of the first row on a phone loads eagerly on the emcee list, and the whole of that row on the event list.
- Every other list picture stays lazy, and a page has at most one high-priority picture.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-images`: "Loading priority" allows a list's first pictures to load eagerly, and a new requirement says which.

## Impact

- `apps/web`: `Battles`, `Emcees`, `Locations`, `Events`. `Img` already supports both props.
- No data, dependency or environment change. No visual change.
