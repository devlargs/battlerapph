# image-storage Delta

## ADDED Requirements

### Requirement: Small copies are stored with the picture
Saving a new emcee picture in the admin console SHALL store a face copy and a card copy with it, and saving a new event picture SHALL store a card copy. Failing to make a copy SHALL NOT stop the save. When a picture changes without a new copy, the old copy SHALL no longer be used. Replacing the picture or deleting the record SHALL remove its stored copies.

#### Scenario: New emcee picture
- **WHEN** an admin saves an emcee with a new picture
- **THEN** the emcee has a square face copy and a card copy made from it

#### Scenario: Copy fails
- **WHEN** a copy cannot be made
- **THEN** the emcee is still saved with the new picture and without that copy

#### Scenario: Picture replaced without copies
- **WHEN** an emcee's picture is replaced and no copies are stored
- **THEN** the old copies are cleared

### Requirement: Filling in copies is not an edit
Storing only the copies of an emcee's or event's picture SHALL NOT change when the record was last updated.

#### Scenario: Backfill
- **WHEN** copies are stored for an event that had none
- **THEN** the event's last updated time stays the same

### Requirement: Pictures on other sites are copied only on request
The script that fills in missing copies SHALL skip pictures hosted outside the images bucket unless the person running it asks for them, and SHALL report how many it skipped.

#### Scenario: Default run
- **WHEN** the script runs without the option for other sites
- **THEN** it copies only pictures in the images bucket and prints how many others were skipped
