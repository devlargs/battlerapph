## Context

`EventDetail` renders the poster in a fixed `aspect-[3/4]` box with `object-cover`, 6rem wide on phones and 11rem on wider screens. Poster images come in any shape (many are landscape), so they are cropped and shrunk. The event list already switched to `object-contain` for the same reason.

## Goals / Non-Goals

**Goals:** poster readable on the page, whole poster always visible, a full-size view.

**Non-Goals:** zoom/pan inside the full-size view, changing the battle list, changing data.

## Decisions

- **Poster at its own shape.** The image is rendered with `object-contain` inside a box capped by height (`max-h`) and width, rather than a fixed aspect ratio, so portrait and landscape posters both fit whole. Alternative: keep a fixed box with `object-contain` — leaves large empty bands for landscape posters.
- **Header layout.** Phones: poster full width of the shell (capped height), facts underneath. `md` and up: two columns, poster column ~24rem, title and facts beside it, vertically centred.
- **Blurred backdrop.** The same image, absolutely positioned behind the header, `object-cover`, heavy blur, low opacity, with a gradient into the page background so text stays legible. Decorative (`alt=""`, `aria-hidden`). Skipped when there is no poster.
- **Full-size view.** Wrap the poster in a button that opens the existing `Dialog` with a content override (transparent, wide: up to 95vw / 90dvh) showing the image with `object-contain`, and a visually hidden `DialogTitle` of the event name. Reusing Radix gives Escape, focus trap and outside-click for free. Alternative: link to the raw image in a new tab — leaves the site and depends on the remote host.

## Risks / Trade-offs

- [Blur cost on low-end phones] → one blurred layer only; `motion-safe` not needed since it is static.
- [Very tall posters] → height cap keeps the header from pushing the battle list off screen; full-size view shows detail.
