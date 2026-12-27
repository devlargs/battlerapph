# Design

## Context

Facebook, Instagram, X, YouTube and TikTok send `X-Frame-Options` or `frame-ancestors` on profile pages, so framing the stored address shows an error. Their embed addresses do load. Checked in Chrome on 2026-12-27 from a page with the site's `Document-Isolation-Policy`:

| Network | Embed | Result |
| --- | --- | --- |
| Facebook | `plugins/page.php?href=` | Pages render; 23 of 114 stored links (personal profiles, share links) give an empty transparent frame |
| Instagram | `/<name>/embed/` | Renders |
| Spotify | `/embed/artist/<id>` | Renders |
| YouTube | `embed/videoseries?list=UU…`, `embed?listType=user_uploads&list=<user>` | Channel ids and `/user/` names render; `@handle` does not |
| X | timeline widget | Rate-limited (429), nothing shown |

## Goals / Non-Goals

**Goals:** one component for every social link; no dead or blank windows; no weight added to first views.

**Non-Goals:** proxying other sites to strip their headers; resolving YouTube handles to channel ids; a general in-app browser for any address.

## Decisions

- **A pure helper maps address to embed or `null`** (`lib/social-embed.ts`). It parses with `URL`, checks the host exactly, and rebuilds the embed address from the parsed id. `null` means a plain new-tab link. Proxying was rejected: it breaks the networks' terms and their pages.
- **The link stays an `<a target="_blank">`** and only a plain click is intercepted, so it works before scripts load and for modified clicks.
- **Native `<dialog>` with `showModal()`** gives the focus trap, Escape, focus return and top layer with no library. The existing dialogs are plain `div`s without a trap.
- **The message sits behind a transparent frame.** The page cannot read a cross-origin frame, so it cannot tell an empty one. The frame gets `color-scheme: light`, otherwise the browser paints an opaque canvas in dark mode and hides the message.
- **The frame is sandboxed** without top navigation, so a tap inside cannot replace the site; popups may leave the sandbox so links open normally.
- **The window is behind `lazy()`** to keep it out of first views.

## Risks / Trade-offs

- Networks can change their embeds → "Open in new tab" is always visible.
- About two thirds of YouTube links are handles or custom names and still open a tab → they switch over by themselves if the admin stores the `/channel/UC…` address.
- Escape does not reach the page while the focus is inside the other site's frame → the close button and a tap outside still work.
