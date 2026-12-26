# content-images Delta

## MODIFIED Requirements

### Requirement: Small copies of emcee pictures and event posters
Where an emcee's picture is drawn in a small square (battle lists, battle pages, champions, search suggestions), the public site SHALL load the emcee's face copy, a square WebP of at most 160 px. Emcee cards on the emcee list and home page SHALL load the emcee's card copy, and event pictures on the event list and home page SHALL load the event's card copy, each a WebP whose longest side is at most 480 px. When there is no copy the site SHALL load the original.

#### Scenario: Champion portrait
- **WHEN** `/tournaments` renders a champion who has a face copy
- **THEN** the portrait loads the copy and not the original

#### Scenario: Event list
- **WHEN** `/events` renders an event whose poster was uploaded at 1200×1800
- **THEN** its card loads a copy at most 480 px tall

#### Scenario: No copy
- **WHEN** an emcee has a picture but no copies
- **THEN** every place that shows the emcee loads the original
