# Spec Delta

## ADDED Requirements

### Requirement: Account deletion form opens on request
The settings page SHALL show a signed-in user a "Delete account" button without the deletion warning or the username field. The warning, the username field and the final delete button SHALL appear only after the user presses that button, and the user SHALL be able to close them again with "Cancel".

#### Scenario: Settings page opened
- **WHEN** a signed-in user opens `/account/settings`
- **THEN** the "Delete account" section shows only a "Delete account" button, with no warning and no username field

#### Scenario: Form opened
- **WHEN** the user presses "Delete account"
- **THEN** the warning, the username field and a disabled final "Delete account" button appear, keyboard focus is in the username field, and nothing is deleted

#### Scenario: Form cancelled
- **WHEN** the user presses "Cancel" in the open form
- **THEN** the form closes, nothing is deleted, keyboard focus returns to the "Delete account" button, and the username field is empty when the form is opened again

#### Scenario: Deletion in progress
- **WHEN** the deletion has been sent and has not finished
- **THEN** "Cancel" is disabled
