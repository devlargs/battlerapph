# verse-generation Delta

## MODIFIED Requirements

### Requirement: Who sees Generate Verse
The Verses list SHALL show a "Generate Verse" action on a battle only when the signed-in user's role is superadmin, the battle's status is Empty and the admin console is running locally in development. Admins, battles with lines, and the deployed production and staging consoles SHALL NOT show it. On a battle with no YouTube video the action SHALL be disabled, also when it reads "Add to queue", and its hover text SHALL say the battle has no video yet.

#### Scenario: Superadmin on a new battle locally
- **WHEN** a superadmin opens the Verses list in the locally running console and a battle's status is Empty
- **THEN** that battle's row shows "Generate Verse"

#### Scenario: Admin role
- **WHEN** a user with role admin opens the same list locally
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle already has lines
- **WHEN** a battle's status is In Progress or Published
- **THEN** its row does not show "Generate Verse"

#### Scenario: Deployed console
- **WHEN** a superadmin opens the Verses list on the production or staging console
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle without a video
- **WHEN** a superadmin opens the list locally and an Empty battle has no YouTube video
- **THEN** its "Generate Verse" button is disabled, its hover text says there is no YouTube video yet, and clicking it queues nothing

#### Scenario: Video added later
- **WHEN** a YouTube video is added to that battle
- **THEN** its "Generate Verse" button can be clicked

### Requirement: Audio source
Generation SHALL transcribe the audio of the battle's YouTube video, the same one the verse editor plays, so line times match the editor's player. A battle that has no YouTube video when its transcription starts SHALL fail with a message saying so, and nothing is saved.

#### Scenario: No video
- **WHEN** a queued battle's YouTube video was removed before its transcription starts
- **THEN** a message says the battle has no video and nothing is saved
