# Spec Delta

## ADDED Requirements

### Requirement: Venue card picture
Venue cards on the venue list and the home page SHALL load the venue's card copy, a WebP whose longest side is at most 640 px, and SHALL load the original when there is no copy. Saving a new venue picture in the admin console SHALL store a card copy with it; failing to make the copy SHALL NOT stop the save. When a venue's picture changes without a new copy, the old copy SHALL no longer be used.

#### Scenario: Venue list
- **WHEN** `/locations` renders a venue whose picture was uploaded at 1920×1080
- **THEN** its card loads a copy at most 640 px wide

#### Scenario: Picture replaced without a copy
- **WHEN** a venue's picture is replaced and no copy is stored
- **THEN** its card shows the new original, not the old copy
