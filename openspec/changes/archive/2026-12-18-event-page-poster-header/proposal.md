## Why

On an event page the poster sits in a small 3:4 box and is cropped to fill it, so a wide poster loses its sides and the text on it can't be read. The poster is often the only record of the event's line-up, so visitors need to see all of it.

## What Changes

- The event page header shows the whole poster, uncropped, at its own shape, much larger than today.
- Behind the header, a dimmed, blurred copy of the poster fills the band so the header takes on the event's look.
- Tapping or clicking the poster opens it full size over the page; Escape, the close button or a click outside closes it.
- League, name and the date / venue / battles facts stay, laid out beside the poster on wide screens and under it on phones.
- Events without a poster keep the placeholder and have nothing to open.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `event-pages`: the Event page requirement gains the poster behaviour (shown whole, opens full size).

## Impact

- `apps/web/src/components/EventDetail.tsx` (header and loading skeleton).
- Reuses the existing dialog component; no new dependencies, no data or schema changes.
