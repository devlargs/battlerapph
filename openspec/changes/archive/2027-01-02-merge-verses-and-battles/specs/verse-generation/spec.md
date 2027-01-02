# Spec Delta

## MODIFIED Requirements

### Requirement: Who sees Generate Verse
The Battles list SHALL show a "Generate Verse" action on a battle only when the signed-in user's role is superadmin, the battle's status is Empty and the admin console is running locally in development. Admins, battles with lines, and the deployed production and staging consoles SHALL NOT show it. On a battle with no YouTube video the action SHALL be disabled, also when it reads "Add to queue", and its hover text SHALL say the battle has no video yet.

#### Scenario: Superadmin on a new battle locally
- **WHEN** a superadmin opens the Battles list in the locally running console and a battle's status is Empty
- **THEN** that battle's row shows "Generate Verse"

#### Scenario: Admin role
- **WHEN** a user with role admin opens the same list locally
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle already has lines
- **WHEN** a battle's status is In Progress or Published
- **THEN** its row does not show "Generate Verse"

#### Scenario: Deployed console
- **WHEN** a superadmin opens the Battles list on the production or staging console
- **THEN** no row shows "Generate Verse"

#### Scenario: Battle without a video
- **WHEN** a superadmin opens the list locally and an Empty battle has no YouTube video
- **THEN** its "Generate Verse" button is disabled, its hover text says there is no YouTube video yet, and clicking it queues nothing

#### Scenario: Video added later
- **WHEN** a YouTube video is added to that battle
- **THEN** its "Generate Verse" button can be clicked

### Requirement: Saving a generated verse
The generated lines SHALL be saved by the same all-or-nothing verse save and validation that the editor uses, based on the battle's verses version at the moment its transcription starts. Afterwards the battle SHALL be In Progress. If lines were saved for the battle in the meantime, the save SHALL be rejected with the "changed somewhere else" message and the existing lines SHALL stay unchanged.

#### Scenario: Success
- **WHEN** generation finishes for an Empty battle
- **THEN** its lines are saved, its status reads In Progress, and the Battles list shows it without a reload

#### Scenario: Lines added meanwhile
- **WHEN** another admin saves lines for the battle while it is being transcribed
- **THEN** the generated lines are not saved and the "changed somewhere else" message is shown

#### Scenario: Lines added while waiting
- **WHEN** a battle got lines while it was waiting in the queue
- **THEN** it is marked failed as already having lines, without downloading anything
