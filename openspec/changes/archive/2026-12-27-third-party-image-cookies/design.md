# Design

## Context

Measured with Lighthouse on a Chrome profile holding YouTube and FlipTop cookies, clearing the cache before each run, against the live home page behind a local proxy:

| Setup | Score | Cookie issues |
| --- | --- | --- |
| Today | 77 | YouTube 9 pictures, FlipTop 13 |
| `i.ytimg.com` only | 77 | FlipTop 13 |
| Header only | 100 | none |
| Both | 100 | none |

## Goals / Non-Goals

**Goals:** no third-party cookies sent with pictures; embeds keep working.

**Non-Goals:** copying FlipTop's portraits into our storage. The `image-storage` spec allows that only on request, because they are someone else's pictures.

## Decisions

- **`Document-Isolation-Policy: isolate-and-credentialless`** rather than `Cross-Origin-Embedder-Policy: credentialless`: the latter also blocks frames that do not send the header themselves, which would break the YouTube player, the map and reCAPTCHA.
- **Not `crossorigin="anonymous"` on pictures**: `www.fliptop.com.ph` sends no CORS header, so its pictures would not load.
- **One early connection, without a `crossorigin` twin**: Chrome keeps cookie-free connections apart, but a comparison of seven loads each showed no difference in when the first thumbnail arrives with either hint, both or none.

## Risks / Trade-offs

- [Browsers that do not support the header ignore it] → they still send FlipTop's cookies where they allow third-party cookies; copying the portraits is the full fix.
- [The header changes how the page is isolated] → checked that the player plays, the map loads and reCAPTCHA returns a token with it.
