## MODIFIED Requirements

### Requirement: Annotation ownership
Through the API, an annotation SHALL be editable and deletable only by its author or an admin. Its explanation SHALL be 1 to 1000 characters after trimming.

#### Scenario: Another user deletes an annotation
- **WHEN** a user deletes an annotation written by someone else through the API
- **THEN** nothing is deleted

#### Scenario: Explanation too long
- **WHEN** an annotation is saved with an explanation longer than 1000 characters
- **THEN** nothing is saved

## ADDED Requirements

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
