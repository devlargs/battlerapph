# Design

## Context

React 19's server renderer emits `<link rel="preload" as="image">` for every
`<img>` that is not `loading="lazy"` (and not `fetchPriority="low"`). That is
where the battle page's eight preloads come from; making below-the-fold images
lazy removes them without any head changes.

## Decisions

- **One component, `components/ui/Img.tsx`.** Props: `src`, `alt` (required
  string), `width`, `height` (required numbers), `priority` (eager +
  `fetchPriority="high"`), `eager` (eager without high priority, for small
  first-screen faces), `decorative` (renders `alt=""`), plus `className`.
  Always `decoding="async"` and `referrerPolicy="no-referrer"`. Type-level
  `alt` + `decorative` cannot be combined (`decorative` makes `alt` optional).
- **Dimensions are the display ratio**, not the source size: CSS already sizes
  each picture (`h-full w-full object-cover` inside an aspect box), so the
  attributes only need the right ratio (16:9 thumbs 320×180, squares 400×400,
  4:5 tiles 400×500, 3:4 tournament art 300×400, 16:10 venues 480×300, 2:1
  tournament cards 480×240). The event poster's natural ratio is unknown; it
  gets 800×1000 with `h-auto w-auto` CSS so the loaded picture keeps its shape.
- **Test by source scan** (`src/lib/content-images.test.ts`): reads every
  `.tsx` under `src/components` and fails on `<img` outside `ui/Img.tsx` and on
  `alt=""` anywhere. It keeps the rule without needing a DOM render of every
  page.
- **Thumbnails**: `youtubeCardThumbnailUrl` in `@battlerapph/utils` returns
  `mqdefault.jpg`; `youtubeThumbnailUrl` (hqdefault) stays for the featured
  battle, share image and JSON-LD.
- **Hotlinked pictures** stay; the owner decides on copying them (#11, #12).

## Risks

- A lazy image inside a hidden-on-mobile block still loads only when visible,
  which is the intent.
