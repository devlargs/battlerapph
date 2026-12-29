## Context

FlipTop has an 800-character description, Motus one sentence. Founder portraits are about 400 by 500 or larger but are shown at 80 by 80.

## Goals / Non-Goals

**Goals:** fill the header's width with what the page already holds, for long and short descriptions alike.

**Non-Goals:** new content, new design values, changes to other pages.

## Decisions

- Two columns from 768px: the league on the left, founders on the right. The counts stay a full-width strip below, because stacking them in the right column would leave a gap on the left for a short description.
- From 1024px a single founder's portrait stretches to the height of the league column, cropped to fill, so the columns end together whatever the description's length.
- Several founders use small portraits in a list.
- Without founders, the name and the description share the two columns.
- Source order stays league, founders, counts, so phones and screen readers read it the same way.

## Risks / Trade-offs

- [A tall crop could cut a face] → the crop is centred near the top of the picture and the portrait has a minimum height.
