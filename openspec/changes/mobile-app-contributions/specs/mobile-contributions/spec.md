# Spec Delta

## Purpose

Defines what a signed-in user can add to or change in Battle Rap PH content from the mobile app on Android and iOS (line annotations), and how the app reports refusals.

## ADDED Requirements

### Requirement: Viewing annotations in the app
In watch mode each lyric line SHALL show how many annotations it has and, when opened, list them with the annotated phrase (or "Whole line"), the explanation and the author's username. Anyone, signed in or not, SHALL be able to view them.

#### Scenario: Line with an annotation
- **WHEN** a user opens the annotations of a line someone explained
- **THEN** the explanation and its author's username are listed

### Requirement: Adding an annotation from the app
A signed-in user SHALL be able to save an explanation for a whole line or for a phrase in it. The explanation is required and is saved under the user's name.

#### Scenario: Annotating a whole line
- **WHEN** a signed-in user saves an explanation for a whole line
- **THEN** the annotation is stored and listed under their username as "Whole line"

#### Scenario: Annotating a phrase
- **WHEN** a signed-in user picks a phrase in the line and saves an explanation
- **THEN** the annotation is stored for exactly that phrase and listed under their username

#### Scenario: Empty explanation
- **WHEN** the explanation is blank
- **THEN** nothing is saved and the user sees "Write an explanation before saving."

### Requirement: Sign-in prompt when signed out
A signed-out user who starts to annotate SHALL be offered the app's sign-in instead of a refusal, and after signing in SHALL return to the same line with the annotation form open.

#### Scenario: Signed-out user taps annotate
- **WHEN** a signed-out user taps to annotate a line
- **THEN** the app's sign-in opens, and nothing is saved

#### Scenario: Signing in from the prompt
- **WHEN** that user completes sign-in
- **THEN** they are back on the same line with the annotation form open

### Requirement: Editing and deleting from the app
Edit and Delete SHALL be offered only on annotations the signed-in user wrote, or on every annotation when the user is an admin. An edit or delete SHALL be saved before the list changes. If the save is refused or fails, the list SHALL stay as it was and the user SHALL be told.

#### Scenario: Author edits their annotation
- **WHEN** a signed-in user edits the explanation of their own annotation and saves
- **THEN** the new explanation is stored and is still shown after reopening the battle

#### Scenario: Author deletes their annotation
- **WHEN** a signed-in user deletes their own annotation and confirms
- **THEN** it is removed and does not come back after reopening the battle

#### Scenario: Someone else's annotation
- **WHEN** a signed-in user who is not an admin opens a line with another user's annotation
- **THEN** that annotation shows no Edit or Delete

#### Scenario: Save refused
- **WHEN** an edit or delete is refused because the user may not change that annotation
- **THEN** the annotation stays as it was and the user sees "You can only change your own annotations."

### Requirement: Server rules reported in the app
The app SHALL apply no looser rules than `line-annotations`, and SHALL show the same messages as the website when the server refuses a save for length, line or span, or volume limits.

#### Scenario: Hourly limit reached
- **WHEN** a user who saved 30 annotations in the last hour saves another from the app
- **THEN** nothing is saved and the user sees "You have added a lot of annotations in the last hour. Try again later."

#### Scenario: Total limit reached
- **WHEN** a user who has 500 annotations saves another from the app
- **THEN** nothing is saved and the user sees "You have reached the annotation limit for your account."

#### Scenario: Explanation too long
- **WHEN** a user tries to save an explanation longer than 1000 characters
- **THEN** nothing is saved and the user is told the explanation is too long

### Requirement: Failed save keeps the draft
When saving a new annotation or an edit fails for a network or server error, the app SHALL keep the typed explanation in the form and tell the user, so they can retry without retyping.

#### Scenario: Network drops during save
- **WHEN** the connection fails while a user saves an annotation
- **THEN** the form stays open with the explanation still filled in, and the user sees that the save failed
