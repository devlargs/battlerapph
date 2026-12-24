# Proposal

## Why

Issue #34: every picture on the public site renders with an empty `alt`, none
has `width`/`height` (layout shifts as they load), battle cards load the
letterboxed 480×360 YouTube image, and React's server render preloads every
eager image, so a battle page's head asks for six "More from this event"
thumbnails before the picture the visitor sees first. Screen readers get
nothing and Google Images cannot index emcee portraits or venue photos.

## What Changes

- One image component for the website that requires `alt`, `width` and
  `height`, lazy-loads and decodes asynchronously by default, and marks one
  hero per page with `fetchpriority="high"`. Decorative copies (a backdrop of a
  picture that is shown again, or a picture inside a link already labelled by
  its text) opt in explicitly with a `decorative` prop and get `alt=""`.
- Real alt text from data we already have: the emcee alias for portraits,
  `<battle name> thumbnail` for battle cards, the venue name, the tournament
  name, the event name for event art, and each champion's alias.
- Every `<img>` in server HTML has `width` and `height`, so space is reserved.
- Below-the-fold images are `loading="lazy"`, so React no longer preloads them;
  only the page's hero images are eager.
- Battle cards and lists use YouTube's `mqdefault.jpg` (320×180, true 16:9);
  share images and structured data keep `hqdefault.jpg`.
- A unit test scans the website's components and fails on a raw `<img>` or an
  empty `alt` outside the image component.
- Hotlinked emcee pictures (fliptop.com.ph) are left as they are: copying them
  into our storage is the owner's call (storage and egress cost, #11, #12).

## Capabilities

### New Capabilities
- `content-images`: how the public site renders content pictures: alt text,
  reserved size, loading priority and thumbnail size.

### Modified Capabilities

## Impact

- `apps/web/src/components/ui/Img.tsx` (new) and every component that renders
  an `<img>`: `Home`, `Battles`, `BattleDetail`, `Emcees`, `EmceeDetail`,
  `Events`, `EventDetail`, `Locations`, `LocationDetail`, `Tournaments`,
  `TournamentDetail`, `tournament/ChampionPictures`, `OmnisearchResults`.
- `packages/utils/src/youtube.ts`: new `youtubeCardThumbnailUrl`.
- No data, migration or new dependency.
