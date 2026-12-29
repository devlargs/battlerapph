## ADDED Requirements

### Requirement: Likes and dislikes in watch mode
Each saved annotation shown in watch mode SHALL show its likes and dislikes. A visitor who did not write it SHALL be able to like or dislike it there.

#### Scenario: Liking while watching
- **WHEN** a signed-in visitor likes another user's annotation in watch mode
- **THEN** its count goes up, and the same count is on the author's page

#### Scenario: Signed-out visitor in watch mode
- **WHEN** a signed-out visitor presses Like on an annotation
- **THEN** the annotation panel gives way to the sign-in dialog
