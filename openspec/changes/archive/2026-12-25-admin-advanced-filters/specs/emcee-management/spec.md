# Spec Delta

## ADDED Requirements

### Requirement: No picture filter
The Emcees page SHALL offer a "No picture" toggle in its Advanced filters panel that lists only emcees with neither a stored picture nor a picture source link. It SHALL combine with the search, the Complete filter and "Most battles", and Clear filters SHALL turn it off. Saving a picture for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No picture
- **WHEN** emcee A has a stored picture, emcee B has only a picture source link and emcee C has neither, and an admin turns on "No picture"
- **THEN** only emcee C is listed

#### Scenario: Adding a picture while filtered
- **WHEN** an admin with "No picture" on adds a picture to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it
