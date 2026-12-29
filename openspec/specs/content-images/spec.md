# content-images Specification

## Purpose

Defines how the public site renders content pictures: their alt text, the
space they reserve, which ones load first, and the thumbnail size cards use.

## Requirements

### Requirement: Content images have alt text
The public site SHALL give every content picture an `alt` built from data it already has: the emcee alias for a portrait, `<battle name> thumbnail` for a battle thumbnail, the home page's featured battle included wherever its picture is drawn, the venue name for a venue photo, the tournament name for tournament art, the event name for event art and poster, and the champion's alias for a champion picture. An image MAY have `alt=""` only when it is marked decorative in code: a backdrop that repeats a picture shown elsewhere on the page, or a picture inside a link whose own text already names it. A unit test SHALL fail when a component renders a raw `<img>` or an empty `alt` outside the shared image component.

#### Scenario: Emcee portrait
- **WHEN** a visitor opens `/emcees/damsa`
- **THEN** the portrait renders with `alt="Damsa"`

#### Scenario: Battle card
- **WHEN** `/battles` renders a card for "Damsa vs Towpher"
- **THEN** its thumbnail has `alt="Damsa vs Towpher thumbnail"`

#### Scenario: Unmarked empty alt
- **WHEN** a component adds `<img alt="">` or a raw `<img>`
- **THEN** `npm run test` fails

#### Scenario: Featured battle
- **WHEN** the home page features "Poison13 vs Keelan"
- **THEN** both places its picture is drawn have `alt="Poison13 vs Keelan thumbnail"`

### Requirement: Content images reserve their space
Every `<img>` the public site renders on the server SHALL carry `width` and `height` attributes, so the page does not shift as pictures load.

#### Scenario: Home page
- **WHEN** the home page is server-rendered
- **THEN** every `<img>` in the HTML has `width` and `height`

### Requirement: Loading priority
The public site SHALL load and decode pictures lazily (`loading="lazy"`, `decoding="async"`) except the hero picture in a page's first screen (home featured thumbnail, emcee portrait, event poster, venue photo, tournament art, the first emcee's face on a battle page, a list's first pictures), which loads eagerly and the main one carries `fetchpriority="high"`. A page SHALL NOT preload images that are below its first screen.

#### Scenario: Battle page preloads
- **WHEN** `/battles/damsa-vs-towpher` is server-rendered
- **THEN** the head preloads at most the first emcee's picture; the other faces and the "More from this event" thumbnails render with `loading="lazy"`

#### Scenario: Venue page hero
- **WHEN** a venue page is server-rendered
- **THEN** its venue photo has `fetchpriority="high"` and no `loading="lazy"`

### Requirement: Card thumbnail size
Battle cards and lists SHALL use YouTube's 320×180 `mqdefault.jpg` thumbnail; the home featured battle SHALL keep `hqdefault.jpg`. Share images SHALL use `maxresdefault.jpg` (1280×720) when the video is known to have it and `hqdefault.jpg` otherwise; structured data SHALL list every size known to exist.

#### Scenario: Battles list
- **WHEN** `/battles` renders a battle with a YouTube video
- **THEN** its thumbnail address ends in `/mqdefault.jpg`

### Requirement: Venue card picture
Venue cards on the venue list and the home page SHALL load the venue's card copy, a WebP whose longest side is at most 640 px, and SHALL load the original when there is no copy. Saving a new venue picture in the admin console SHALL store a card copy with it; failing to make the copy SHALL NOT stop the save. When a venue's picture changes without a new copy, the old copy SHALL no longer be used.

#### Scenario: Venue list
- **WHEN** `/locations` renders a venue whose picture was uploaded at 1920×1080
- **THEN** its card loads a copy at most 640 px wide

#### Scenario: Picture replaced without a copy
- **WHEN** a venue's picture is replaced and no copy is stored
- **THEN** its card shows the new original, not the old copy

### Requirement: List page loading priority
On the battle, emcee and venue lists the first card picture SHALL load eagerly with `fetchpriority="high"`, and no other picture on the page SHALL have it. On the emcee and event lists the pictures of the first two cards, the first row on a phone, SHALL load eagerly. All other list pictures SHALL load lazily.

#### Scenario: List page's first picture
- **WHEN** `/battles`, `/emcees` or `/locations` is server-rendered
- **THEN** the first card picture has `fetchpriority="high"` and no `loading="lazy"`, and no other picture on the page has `fetchpriority="high"`

#### Scenario: First card has no picture
- **WHEN** the first emcee on `/emcees` has no picture and the second has one
- **THEN** the second emcee's picture has `fetchpriority="high"`

#### Scenario: Search results on the battle list
- **WHEN** `/battles?q=loonie` shows results without the top three
- **THEN** the first result's thumbnail has `fetchpriority="high"` and the rest are lazy

#### Scenario: Event list
- **WHEN** `/events` is server-rendered
- **THEN** the first two event pictures have no `loading="lazy"` and the rest do

### Requirement: Small copies of emcee pictures and event posters
Where an emcee's picture is drawn in a small square (battle lists, battle pages, champions, search suggestions), the public site SHALL load the emcee's face copy, a square WebP of at most 160 px. Emcee cards on the emcee list and home page SHALL load the emcee's card copy, and event pictures on the event list and home page SHALL load the event's card copy, each a WebP whose longest side is at most 480 px. When there is no copy the site SHALL load the original.

#### Scenario: Champion portrait
- **WHEN** `/tournaments` renders a champion who has a face copy
- **THEN** the portrait loads the copy and not the original

#### Scenario: Event list
- **WHEN** `/events` renders an event whose poster was uploaded at 1200×1800
- **THEN** its card loads a copy at most 480 px tall

#### Scenario: No copy
- **WHEN** an emcee has a picture but no copies
- **THEN** every place that shows the emcee loads the original

### Requirement: Browser picks the size of large pictures
On emcee and venue pages, when a picture has a card copy and the widths of both the copy and the original are known, the public site SHALL offer both with `srcset` and `sizes`. Otherwise it SHALL load the original.

#### Scenario: Phone
- **WHEN** a phone opens the page of an emcee whose card copy is wide enough for the screen
- **THEN** the browser loads the card copy

#### Scenario: Width of the original unknown
- **WHEN** the original is on another site and its address does not state its width
- **THEN** the page loads the original without `srcset`
