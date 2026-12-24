# Spec Delta

## ADDED Requirements

### Requirement: Top three layout
When the first page is shown without a search and has at least four battles, the top three SHALL be shown larger than the rest. Each SHALL show its rank on the corner of its thumbnail, then one line with the format, league and event, then the battle name, then its view count. The first SHALL also show its emcees. Nothing in a top-three card SHALL be pushed to a far corner away from the rest of its details.

#### Scenario: Rank on the thumbnail
- **WHEN** a visitor opens the battles page sorted by most viewed
- **THEN** the numbers 1, 2 and 3 appear on the corners of the top three thumbnails

#### Scenario: Details read top to bottom
- **WHEN** a visitor looks at the first battle's card
- **THEN** the format, league and event line, the name, the emcees and the view count appear in one stack beside the thumbnail, in that order
