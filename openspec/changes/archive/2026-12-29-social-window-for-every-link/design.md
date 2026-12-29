# Design

## Context

Checked on 2026-12-29:

| Address | Finding |
| --- | --- |
| `x.com` profile | `X-Frame-Options: SAMEORIGIN` |
| X timeline embed | 429 "Rate limit exceeded", as in the two earlier changes |
| `www.fliptop.com.ph`, `www.uprisingrecords.com.ph` | No frame restriction; both render in Chrome inside the window's sandbox |
| Motus' website | `youtube.com/c/…`, refuses frames; the channel's uploads list can play |

## Decisions

- **A window with our own panel where nothing can be framed.** It shows the owner, the network, the address and one "Open in new tab" button. An empty frame or X's error text was rejected.
- **Websites are an allow-list of hosts,** shared by the embed rules and the CSP. Allowing any `https:` frame would weaken the policy for the whole site, and a site that refuses framing would show a browser error the page cannot detect. An unlisted website gets the panel until its host is added.
- **Links keep `href` and `target="_blank"`.** Search engines, modified clicks and visitors without JavaScript still get a real link; a normal click is intercepted.
- **The mobile app uses `react-native-webview`.** It is already in the builds and is not subject to frame restrictions, so X loads there. `expo-web-browser` would be a new dependency. Only http(s) pages load, so a network cannot switch the visitor to its own app.

## Risks / Trade-offs

- X costs one more click than before → the button is the panel's only action.
- A listed website may start refusing frames → "Open in new tab" stays in the window's header.
