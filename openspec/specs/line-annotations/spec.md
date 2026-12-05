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
Through the API, an annotation SHALL be editable and deletable only by its author or an admin. Its explanation SHALL be 1 to 5000 characters after trimming.

#### Scenario: Another user deletes an annotation
- **WHEN** a user deletes an annotation written by someone else through the API
- **THEN** nothing is deleted
