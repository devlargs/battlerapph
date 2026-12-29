# line-annotations Specification

## Purpose
Defines how signed-in visitors explain lyric lines (or phrases within them) and how those explanations are shown.

## Requirements

### Requirement: Viewing annotations
In watch mode each line SHALL show its saved annotations: the annotated phrase (or "Whole line"), the explanation and the author's username.

#### Scenario: Line with an annotation
- **WHEN** a visitor opens the annotations of a line someone explained
- **THEN** the explanation and its author are listed

### Requirement: Adding an annotation
A signed-in visitor SHALL be able to save an explanation for a whole line or for a phrase in it (first case-insensitive match). The explanation is required and is saved under the visitor's name.

#### Scenario: Annotating a phrase
- **WHEN** a signed-in visitor saves an explanation for a phrase found in the line
- **THEN** the annotation is stored and listed under their username

#### Scenario: Phrase not in the line
- **WHEN** the phrase does not appear in the line
- **THEN** nothing is saved and the visitor is told the phrase was not found

#### Scenario: Empty explanation
- **WHEN** the explanation is blank
- **THEN** nothing is saved and the visitor sees "Write an explanation before saving."

### Requirement: Sign-in required to annotate
Saving an annotation without a session SHALL fail with "Log in on battlerapph.com to add annotations."

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor tries to save an annotation
- **THEN** the sign-in message is shown and nothing is saved

### Requirement: Annotation ownership
Through the API, an annotation SHALL be editable and deletable only by its author or an admin. Its explanation SHALL be 1 to 1000 characters after trimming.

#### Scenario: Another user deletes an annotation
- **WHEN** a user deletes an annotation written by someone else through the API
- **THEN** nothing is deleted

#### Scenario: Explanation too long
- **WHEN** an annotation is saved with an explanation longer than 1000 characters
- **THEN** nothing is saved

### Requirement: Annotations match a real line
An annotation SHALL be saved only when its line exists in its battle and its span (start and end offsets) lies within that line's text. This SHALL hold for direct API writes as well as the site.

#### Scenario: Line not in the battle
- **WHEN** an annotation is saved for a line that the battle does not have
- **THEN** nothing is saved and the visitor is told the line cannot be annotated

#### Scenario: Span past the end of the line
- **WHEN** an annotation's end offset is past the end of the line's text
- **THEN** nothing is saved

### Requirement: Annotation volume limits
An ordinary signed-in user SHALL be able to save at most 30 annotations in any rolling hour and at most 500 in total. Admins and server-side writes SHALL NOT be limited. Over a limit, nothing is saved and the visitor is told so.

#### Scenario: Hourly limit reached
- **WHEN** a user who saved 30 annotations in the last hour saves another
- **THEN** nothing is saved and the visitor sees "You have added a lot of annotations in the last hour. Try again later."

#### Scenario: Total limit reached
- **WHEN** a user who has 500 annotations saves another
- **THEN** nothing is saved and the visitor sees "You have reached the annotation limit for your account."

#### Scenario: Admin is not limited
- **WHEN** an admin who saved 30 annotations in the last hour saves another
- **THEN** it is saved

### Requirement: Annotation list size per battle
A battle page SHALL load at most the 500 newest annotations of that battle, listed oldest first.

#### Scenario: Battle with more than 500 annotations
- **WHEN** a battle has 501 annotations
- **THEN** the page receives the 500 newest and not the oldest one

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

### Requirement: Likes and dislikes in watch mode
Each saved annotation shown in watch mode SHALL show its likes and dislikes. A visitor who did not write it SHALL be able to like or dislike it there.

#### Scenario: Liking while watching
- **WHEN** a signed-in visitor likes another user's annotation in watch mode
- **THEN** its count goes up, and the same count is on the author's page

#### Scenario: Signed-out visitor in watch mode
- **WHEN** a signed-out visitor presses Like on an annotation
- **THEN** the annotation panel gives way to the sign-in dialog
