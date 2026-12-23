## MODIFIED Requirements

### Requirement: Bracket zoom
The bracket SHALL be shown inside a canvas: a framed area as wide as the page section, whose height is that of the fitted bracket (capped at most of the screen height), and whose size SHALL NOT change while the visitor zooms. The canvas SHALL offer zoom in, zoom out and fit-to-screen buttons inside it, and SHALL zoom with ctrl/cmd + wheel, trackpad pinch and two-finger touch pinch. Zooming SHALL scale only the bracket inside the canvas, never the canvas or the rest of the page. Zoom SHALL stay between half the fit scale and twice the natural size. While the bracket is larger than the canvas, the visitor SHALL be able to pan it inside the canvas by scrolling or dragging, and the bracket's links SHALL keep working. While it is smaller, it SHALL stay centred in the canvas.

#### Scenario: Zooming in
- **WHEN** a visitor viewing the fitted bracket clicks zoom in
- **THEN** the bracket grows inside the canvas, the canvas keeps its size, and the rest can be reached by scrolling or dragging inside the canvas

#### Scenario: Zooming out
- **WHEN** a visitor zooms out below the fit scale
- **THEN** the bracket shrinks and stays centred while the canvas keeps its size

#### Scenario: Back to fit
- **WHEN** a zoomed-in visitor clicks the fit button
- **THEN** the whole bracket is visible again without scrolling

#### Scenario: Pinch on a phone
- **WHEN** a visitor pinches out with two fingers on the bracket
- **THEN** the bracket zooms in around the pinch, inside the canvas

#### Scenario: Zoom limits
- **WHEN** a visitor keeps zooming in
- **THEN** the bracket stops growing at twice its natural size and the zoom in button is disabled
