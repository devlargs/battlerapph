## MODIFIED Requirements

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
