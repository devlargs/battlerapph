# content-images Delta

## ADDED Requirements

### Requirement: Small copies of emcee pictures and event posters
Where an emcee's picture is drawn in a small square (battle lists, battle pages, champions, most faced opponents, search suggestions), the public site SHALL load the emcee's face copy, a square WebP of at most 160 px. Emcee cards on the emcee list and home page SHALL load the emcee's card copy, and event pictures on the event list and home page SHALL load the event's card copy, each a WebP whose longest side is at most 480 px. When there is no copy the site SHALL load the original.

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

## MODIFIED Requirements

### Requirement: Loading priority
The public site SHALL load and decode pictures lazily (`loading="lazy"`, `decoding="async"`) except the hero picture in a page's first screen (home featured thumbnail, emcee portrait, event poster, venue photo, tournament art, the first emcee's face on a battle page, a list's first pictures), which loads eagerly and the main one carries `fetchpriority="high"`. A page SHALL NOT preload images that are below its first screen.

#### Scenario: Battle page preloads
- **WHEN** `/battles/damsa-vs-towpher` is server-rendered
- **THEN** the head preloads at most the first emcee's picture; the other faces and the "More from this event" thumbnails render with `loading="lazy"`

#### Scenario: Venue page hero
- **WHEN** a venue page is server-rendered
- **THEN** its venue photo has `fetchpriority="high"` and no `loading="lazy"`
