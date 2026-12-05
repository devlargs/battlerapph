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

### Requirement: User avatar bucket
User pictures SHALL be stored in a public `avatars` bucket that accepts webp, jpeg and png up to 5 MiB, where a signed-in user may write only inside the folder named after their own user id.

#### Scenario: User writes into someone else's folder
- **WHEN** a user uploads to another user's avatar folder
- **THEN** the upload is refused

### Requirement: Stored image addresses
Each content record's picture SHALL be stored as a full URL, and clients SHALL display whatever URL is stored, including older external URLs.

#### Scenario: Record with a legacy image URL
- **WHEN** a record's image is an external URL from before the move to the new storage
- **THEN** that URL is shown as the record's picture
