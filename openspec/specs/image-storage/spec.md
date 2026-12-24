# image-storage Specification

## Purpose
Defines where pictures for content and users are stored, who may upload them, and the limits on uploads.

## Requirements

### Requirement: Content image bucket
Content pictures SHALL be stored in a public `images` bucket that accepts webp, jpeg, png, gif and avif files up to 10 MiB. Only admins and superadmins SHALL be able to upload, replace or delete files there.

#### Scenario: Plain user uploads a content image
- **WHEN** a signed-in user with role `user` uploads to the images bucket
- **THEN** the upload is refused

#### Scenario: Admin uploads a content image
- **WHEN** an admin uploads a png to the images bucket
- **THEN** the file is stored and reachable at its public URL

### Requirement: Stored image addresses
Each content record's picture SHALL be stored as a full URL, and clients SHALL display whatever URL is stored, including older external URLs.

#### Scenario: Record with a legacy image URL
- **WHEN** a record's image is an external URL from before the move to the new storage
- **THEN** that URL is shown as the record's picture

### Requirement: Suggested pictures are private

Pictures sent with feedback SHALL be stored in a private `suggestions` bucket that accepts webp, jpeg and png files up to 2 MiB. Only the submission service SHALL add files. A file SHALL be readable only by admins and by the author of the feedback that names it, and deletable only by superadmins.

#### Scenario: Someone else's suggestion

- **WHEN** a signed-in user asks for a picture another user suggested
- **THEN** it is refused

#### Scenario: Direct upload

- **WHEN** a signed-in user uploads to the suggestions bucket directly
- **THEN** the upload is refused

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
