## MODIFIED Requirements

### Requirement: Verse results open at the line's time
Choosing a verse result SHALL open the battle's watch mode at that line's timestamp (`/battles/<slug or id>/watch?t=<seconds>`), not the battle page.

#### Scenario: Opening a verse hit
- **WHEN** a visitor chooses a verse line result
- **THEN** the battle's watch mode opens with the video starting at that line's time and that line shown in the lyrics

#### Scenario: Battle without a slug
- **WHEN** a visitor chooses a verse line result whose battle has no slug
- **THEN** watch mode opens at `/battles/<battle id>/watch?t=<seconds>`
