# Proposal

## Why

Opening a Facebook link often looks broken. Facebook answers its page frame in one of three ways, and only the first looks right. Measured on 2026-12-29 for the 116 stored Facebook links that can be framed:

| Facebook answers with | Links |
| --- | --- |
| A full card: cover, details and posts | 65 |
| An old, cut-off strip with an empty white area under it (FlipTop is one) | 30 |
| Nothing | 21 |

## What Changes

- The window shows Facebook's frame only when Facebook answers with the full card.
- Every other Facebook link shows the window's own panel, the one X links have: what it is, the address, and "Open in new tab".
- The note behind the frame ("If this is empty…") and the white strip go away.

This replaces the current rule that the short card is shown on a white background.

Out of scope: the mobile app, which opens the real Facebook page; other networks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `social-links`: "Empty profile message" is replaced by a rule on when Facebook is framed; the panel also covers Facebook pages that have no full card.

## Impact

- `apps/web`: a small address on the site's own server that asks Facebook which answer a page gets, and the social window.
- No new dependency, environment variable or database change.
