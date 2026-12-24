# Design

## Context

Lighthouse 13.9 fails "Touch targets" on `/`, emcee, tournament and league pages. The issue puts all four down to `.over-stretched` links, but the tournament failures are the bracket's own links: the canvas scales it to about 0.29 on a phone. Several rows also clip their second line (`overflow: hidden`), which would cut off any larger hit area.

## Goals / Non-Goals

**Goals:** both Lighthouse checks pass on phone and desktop for a home, battle, emcee, tournament and league page; larger hit areas that work in practice, not only in the measurement.

**Non-Goals:** 44 px targets in dense rows, which would nearly double row heights; the mobile app; the row layout itself.

## Decisions

- **Vertical padding cancelled by an equal negative margin**, in one rule for small links in rows. Inline padding already leaves the line alone; the margin does the same for links that are flex items. Badge links keep their own padding and get a minimum height.
- **Rows clip sideways only** (`overflow-x: clip`), so long names still end in an ellipsis and the padding stays tappable.
- **Second lines and wrapped lines are spaced by the size of the hit areas.** Otherwise the larger areas would overlap and make wrong taps more likely.
- **Bracket links are switched off below 0.75 scale.** Match cards space their links 32 px apart, which is 24 px at 0.75. Below that, links ignore the pointer and leave the tab order, but stay in the page for screen readers and crawlers. Opening the bracket at a readable size instead was rejected because it drops the fitted first view.
- **Zooming in from below 0.75 goes straight to natural size**, for the button and for a tap (centred on the tapped point). One step is enough, and keyboard users get the links back with one press. Wheel and pinch stay gradual.
- **The emcee's name is hidden text after "All battles"**, so the name starts with what is visible and long names cannot break the heading's layout.

## Risks / Trade-offs

- [One more tap to open a page from a small bracket] → The hint says so, and the links were 4 px tall before.
- [List rows grow by a few pixels] → Compare screenshots of the affected pages.
