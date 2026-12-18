## MODIFIED Requirements

### Requirement: Tournament page
`/tournaments/<slug or id>` SHALL show the tournament's name, picture, league, format, bracket size, year commenced ("—" when not set), dates and champion, and its bracket drawn two-sided like the admin bracket: the first half of each round on the left flowing right, the second half on the right flowing left, the Finals in the centre, with round names and connector lines. An unknown slug or id SHALL show the not-found page.

#### Scenario: Opening Isabuhay
- **WHEN** a visitor opens `/tournaments/isabuhay-2026`
- **THEN** the page shows Isabuhay 2026's details, including the year it commenced, and its two-sided bracket

#### Scenario: Unknown tournament
- **WHEN** a visitor opens `/tournaments/does-not-exist`
- **THEN** the not-found page is shown

#### Scenario: Narrow screen
- **WHEN** a visitor opens a 16-entrant bracket on a phone
- **THEN** the bracket keeps its two-sided shape and is scaled down so the whole bracket fits the screen width without scrolling

## ADDED Requirements

### Requirement: Bracket fits on first view
On a tournament page the bracket SHALL first be shown at the largest scale, no larger than its natural size, at which its full width fits the page, and SHALL fit again when the page width changes while the visitor has not zoomed.

#### Scenario: Wide bracket on a laptop
- **WHEN** a visitor opens a 16-entrant bracket wider than the page
- **THEN** the whole bracket, both halves and the Finals, is visible without scrolling sideways

#### Scenario: Small bracket on a wide screen
- **WHEN** a visitor opens a 4-entrant bracket narrower than the page
- **THEN** the bracket is shown at its natural size, not enlarged

### Requirement: Bracket zoom
The bracket SHALL offer zoom in, zoom out and fit-to-screen buttons, and SHALL zoom with ctrl/cmd + wheel, trackpad pinch and two-finger touch pinch. Zoom SHALL stay between the fit scale (or less, for small brackets) and twice the natural size. While zoomed beyond the page, the visitor SHALL be able to pan by scrolling or dragging, and the bracket's links SHALL keep working.

#### Scenario: Zooming in
- **WHEN** a visitor viewing the fitted bracket clicks zoom in
- **THEN** the bracket grows and can be scrolled or dragged to see the rest

#### Scenario: Back to fit
- **WHEN** a zoomed-in visitor clicks the fit button
- **THEN** the whole bracket is visible again without scrolling

#### Scenario: Pinch on a phone
- **WHEN** a visitor pinches out with two fingers on the bracket
- **THEN** the bracket zooms in around the pinch

#### Scenario: Zoom limits
- **WHEN** a visitor keeps zooming in
- **THEN** the bracket stops growing at twice its natural size and the zoom in button is disabled
