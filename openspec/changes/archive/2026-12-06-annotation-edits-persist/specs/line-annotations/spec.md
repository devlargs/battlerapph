# Spec Delta

## ADDED Requirements

### Requirement: Editing and deleting annotations from the site
In watch mode, Edit and Delete SHALL be offered only on annotations the signed-in visitor wrote, or on every annotation when the visitor is an admin. An edit or delete SHALL be saved before the list changes; if the save is refused or fails, the list SHALL stay as it was and the visitor SHALL be told.

#### Scenario: Author edits their annotation
- **WHEN** a signed-in visitor edits the explanation of their own annotation and saves
- **THEN** the new explanation is stored and is still shown after a reload

#### Scenario: Author deletes their annotation
- **WHEN** a signed-in visitor deletes their own annotation
- **THEN** it is removed from the database and does not come back after a reload

#### Scenario: Someone else's annotation
- **WHEN** a signed-in visitor who is not an admin opens a line with another user's annotation
- **THEN** that annotation shows no Edit or Delete

#### Scenario: Save refused
- **WHEN** an edit or delete is refused because the visitor may not change that annotation
- **THEN** the annotation stays as it was and the visitor sees "You can only change your own annotations."

### Requirement: Annotation author identity in the list
The battle annotation list SHALL include each annotation's author id alongside the author's username.

#### Scenario: Listing annotations
- **WHEN** the site loads a battle's annotations
- **THEN** each annotation carries the id of the user who wrote it
