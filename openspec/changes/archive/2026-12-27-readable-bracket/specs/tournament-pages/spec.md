## ADDED Requirements

### Requirement: Champion's route
In a decided tournament the bracket SHALL draw the champion's side of every match they won, and the connector lines between those matches, in the accent colour, and SHALL show the champion's picture and name directly above the Finals match. While results are hidden or there is no champion, no route SHALL be drawn.

#### Scenario: Decided tournament
- **WHEN** Poison13 won a 16-entrant tournament
- **THEN** Poison13's side is highlighted in Elimination, Quarterfinals, Semifinals and Finals, the lines joining those matches are highlighted, and Poison13's picture and name are above the Finals match

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens that tournament
- **THEN** no side and no line is highlighted

## MODIFIED Requirements

### Requirement: Tournament page
`/tournaments/<slug or id>` SHALL show the tournament's name, picture, league, format, bracket size, year commenced ("—" when not set), dates and champion, and its bracket drawn two-sided like the admin bracket: the first half of each round on the left flowing right, the second half on the right flowing left, the Finals in the centre, with round names and connector lines. On screens narrower than 1024 CSS pixels the bracket SHALL instead be stacked at full size: the left half, then the Finals with the champion, then the right half, each half flowing left to right. An unknown slug or id SHALL show the not-found page.

#### Scenario: Opening Isabuhay
- **WHEN** a visitor opens `/tournaments/isabuhay-2026`
- **THEN** the page shows Isabuhay 2026's details, including the year it commenced, and its two-sided bracket

#### Scenario: Unknown tournament
- **WHEN** a visitor opens `/tournaments/does-not-exist`
- **THEN** the not-found page is shown

#### Scenario: Narrow screen
- **WHEN** a visitor opens a 16-entrant bracket on a phone
- **THEN** the left half, the Finals with the champion, and the right half are stacked, every name is readable without zooming, and nothing scrolls sideways

#### Scenario: 32 entrants on a phone
- **WHEN** a visitor opens a 32-entrant bracket on a phone too narrow for four rounds
- **THEN** each half scrolls sideways inside itself and the page does not

### Requirement: Bracket matches on the website
Each match SHALL show its top and bottom sides, each emcee with their picture where there is room for it and linking to their profile, or "?" for a side not known yet. The winning side SHALL be marked and the losing side dimmed. A match with a bound battle SHALL link to that battle's page, shown as "View battle", and the link's accessible text SHALL also carry the battle's name, without an ending that only repeats that it was a tournament battle (" - Isabuhay Tournament").

#### Scenario: Decided match
- **WHEN** Shehyee beat Bagsik in a match bound to the battle "Shehyee vs Bagsik"
- **THEN** Shehyee is marked as the winner, Bagsik is dimmed, and the match has a "View battle" link to that battle whose accessible text names "Shehyee vs Bagsik"

#### Scenario: Battle name with a tournament ending
- **WHEN** a match is bound to the battle "Aklas vs J-Lem - Isabuhay Tournament"
- **THEN** its link's accessible text names "Aklas vs J-Lem", without the ending

#### Scenario: Undecided side
- **WHEN** a quarterfinal's feeding matches have no winners yet
- **THEN** both of its sides show "?"

### Requirement: Bracket fits on first view
On screens at least 1024 CSS pixels wide, a tournament page's bracket SHALL first be shown at the largest scale, no larger than its natural size, at which its full width fits the page and its height fits the canvas, though its height alone SHALL NOT shrink it below 75%, and SHALL fit again when the page width changes while the visitor has not zoomed.

#### Scenario: Wide bracket on a laptop
- **WHEN** a visitor opens a 16-entrant bracket wider than the page
- **THEN** the whole bracket, both halves and the Finals, is visible without scrolling sideways

#### Scenario: Small bracket on a wide screen
- **WHEN** a visitor opens a 4-entrant bracket narrower than the page
- **THEN** the bracket is shown at its natural size, not enlarged

#### Scenario: Tall 2v2 bracket
- **WHEN** a visitor opens a 16-team 2v2 bracket a little taller than the canvas on a laptop
- **THEN** it is shrunk enough for its bottom matches to be visible, and its links still work

### Requirement: Bracket zoom
On screens at least 1024 CSS pixels wide the bracket SHALL be shown inside a canvas: a framed area as wide as the page section, whose height is that of the fitted bracket (capped at most of the screen height), and whose size SHALL NOT change while the visitor zooms. The canvas SHALL offer zoom in, zoom out and fit-to-screen buttons inside it, and SHALL zoom around the pointer with the mouse wheel (with or without ctrl/cmd), trackpad pinch and two-finger touch pinch. A vertical wheel scroll over the canvas SHALL zoom the bracket and SHALL NOT scroll the page. Zooming SHALL scale only the bracket inside the canvas, never the canvas or the rest of the page. Zoom SHALL stay between half the fit scale and twice the natural size. While the bracket is larger than the canvas, the visitor SHALL be able to pan it inside the canvas by dragging in any direction or by scrolling sideways (horizontal scroll or shift + wheel), and dragging SHALL NOT open the bracket's links. While it is smaller, it SHALL stay centred in the canvas. On narrower screens there SHALL be no canvas and no zoom controls, and scrolling over the bracket SHALL scroll the page.

#### Scenario: Zooming in
- **WHEN** a visitor viewing the fitted bracket clicks zoom in
- **THEN** the bracket grows inside the canvas, the canvas keeps its size, and the rest can be reached by dragging inside the canvas

#### Scenario: Zooming in from a small bracket
- **WHEN** a visitor clicks zoom in while the fitted bracket is too small for its links to be tapped
- **THEN** the bracket goes straight to its natural size

#### Scenario: Zooming out
- **WHEN** a visitor zooms out below the fit scale
- **THEN** the bracket shrinks and stays centred while the canvas keeps its size

#### Scenario: Back to fit
- **WHEN** a zoomed-in visitor clicks the fit button
- **THEN** the whole bracket is visible again without scrolling

#### Scenario: Wheel zoom
- **WHEN** a visitor scrolls the mouse wheel up over the bracket canvas
- **THEN** the bracket zooms in around the pointer and the page does not scroll
- **WHEN** they scroll the wheel down
- **THEN** the bracket zooms out around the pointer

#### Scenario: Sideways scroll pans
- **WHEN** a visitor with a zoomed-in bracket scrolls sideways over the canvas
- **THEN** the bracket pans sideways and does not zoom

#### Scenario: Pinch on a large touch screen
- **WHEN** a visitor on a touch screen at least 1024 pixels wide pinches out with two fingers on the bracket
- **THEN** the bracket zooms in around the pinch, inside the canvas

#### Scenario: Zoom limits
- **WHEN** a visitor keeps zooming in
- **THEN** the bracket stops growing at twice its natural size and the zoom in button is disabled

#### Scenario: Pinch on a phone
- **WHEN** a visitor on a phone pinches or swipes over the bracket
- **THEN** the page itself zooms or scrolls as usual, and no zoom controls are shown

### Requirement: Links in a small bracket
Inside the zoom canvas, links in the bracket SHALL open pages only while the bracket is large enough for each to have its own 24 CSS pixels of height. Below that size, a tap or click on the bracket SHALL bring it to its natural size around that point, the links SHALL be left out of the keyboard order, and the canvas SHALL show a hint to zoom in. The links SHALL stay in the page as first served. Outside the canvas, on narrower screens, the links SHALL always open pages.

#### Scenario: Clicking a small fitted bracket
- **WHEN** a visitor on a laptop clicks a match in a 32-entrant bracket fitted below 75%
- **THEN** no page opens and the bracket is shown at its natural size with that match in view

#### Scenario: Opening an emcee
- **WHEN** that visitor then clicks an emcee's name
- **THEN** the emcee's page opens

#### Scenario: Laptop
- **WHEN** a visitor opens a 16-entrant bracket on a laptop where it fits at 75% or more
- **THEN** its links open pages at once and no hint is shown

#### Scenario: Keyboard
- **WHEN** a keyboard user viewing a bracket fitted below 75% presses the zoom in button once
- **THEN** the bracket's links can be reached with the Tab key

#### Scenario: Tapping the fitted bracket on a phone
- **WHEN** a visitor on a phone taps an emcee's name in the bracket
- **THEN** the emcee's page opens at once
