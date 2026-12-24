## MODIFIED Requirements

### Requirement: Loading priority
The public site SHALL load and decode pictures lazily (`loading="lazy"`, `decoding="async"`) except the hero picture in a page's first screen (home featured thumbnail, emcee portrait, event poster, venue photo, tournament art, battle page emcee faces, a list's first pictures), which loads eagerly and the main one carries `fetchpriority="high"`. A page SHALL NOT preload images that are below its first screen.

#### Scenario: Battle page preloads
- **WHEN** `/battles/damsa-vs-towpher` is server-rendered
- **THEN** the head preloads only the emcee pictures at the top of the page, not the "More from this event" thumbnails, which render with `loading="lazy"`

#### Scenario: Venue page hero
- **WHEN** a venue page is server-rendered
- **THEN** its venue photo has `fetchpriority="high"` and no `loading="lazy"`

## ADDED Requirements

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
