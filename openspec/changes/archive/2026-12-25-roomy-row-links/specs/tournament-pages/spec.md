## ADDED Requirements

### Requirement: Links in a small bracket
Links in the bracket SHALL open pages only while the bracket is large enough for each to have its own 24 CSS pixels of height. Below that size, a tap or click on the bracket SHALL bring it to its natural size around that point, the links SHALL be left out of the keyboard order, and the canvas SHALL show a hint to zoom in. The links SHALL stay in the page as first served.

#### Scenario: Tapping the fitted bracket on a phone
- **WHEN** a visitor on a phone taps a match in the fitted 16-entrant bracket
- **THEN** no page opens and the bracket is shown at its natural size with that match in view

#### Scenario: Opening an emcee
- **WHEN** that visitor then taps an emcee's name
- **THEN** the emcee's page opens

#### Scenario: Laptop
- **WHEN** a visitor opens a 16-entrant bracket on a laptop where it fits at 75% or more
- **THEN** its links open pages at once and no hint is shown

#### Scenario: Keyboard
- **WHEN** a keyboard user on a narrow screen presses the zoom in button once
- **THEN** the bracket's links can be reached with the Tab key

## MODIFIED Requirements

### Requirement: Bracket zoom
The bracket SHALL be shown inside a canvas: a framed area as wide as the page section, whose height is that of the fitted bracket (capped at most of the screen height), and whose size SHALL NOT change while the visitor zooms. The canvas SHALL offer zoom in, zoom out and fit-to-screen buttons inside it, and SHALL zoom around the pointer with the mouse wheel (with or without ctrl/cmd), trackpad pinch and two-finger touch pinch. A vertical wheel scroll over the canvas SHALL zoom the bracket and SHALL NOT scroll the page. Zooming SHALL scale only the bracket inside the canvas, never the canvas or the rest of the page. Zoom SHALL stay between half the fit scale and twice the natural size. While the bracket is larger than the canvas, the visitor SHALL be able to pan it inside the canvas by dragging in any direction or by scrolling sideways (horizontal scroll or shift + wheel), and dragging SHALL NOT open the bracket's links. While it is smaller, it SHALL stay centred in the canvas.

#### Scenario: Zooming in
- **WHEN** a visitor viewing the fitted bracket clicks zoom in
- **THEN** the bracket grows inside the canvas, the canvas keeps its size, and the rest can be reached by dragging inside the canvas

#### Scenario: Zooming in from a small bracket
- **WHEN** a visitor on a phone clicks zoom in while the fitted bracket is too small for its links to be tapped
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

#### Scenario: Pinch on a phone
- **WHEN** a visitor pinches out with two fingers on the bracket
- **THEN** the bracket zooms in around the pinch, inside the canvas

#### Scenario: Zoom limits
- **WHEN** a visitor keeps zooming in
- **THEN** the bracket stops growing at twice its natural size and the zoom in button is disabled
