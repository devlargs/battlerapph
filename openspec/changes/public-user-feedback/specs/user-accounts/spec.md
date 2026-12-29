# user-accounts Delta

## MODIFIED Requirements

### Requirement: Profile privacy and edits
A user SHALL be able to read and update only their own profile, but SHALL NOT change their id, role, email or sign-in method. Others SHALL see only a user's username, names and picture, and the user's feedback while the user shares it.

#### Scenario: User changes own role
- **WHEN** a user updates their own role to admin
- **THEN** the update fails with `profile_role_locked`

#### Scenario: User changes own first name
- **WHEN** a user updates their own first name
- **THEN** the change is stored

### Requirement: Taken username fallback
When the chosen username is already taken, with or without the same capitals, sign-up SHALL still succeed, keeping a generated username, and SHALL tell the user so.

#### Scenario: Username taken
- **WHEN** a visitor signs up with a username someone else has
- **THEN** the account is created and the visitor sees "Account created. That username was taken, so we picked one for you."

#### Scenario: Same username in other capitals
- **WHEN** a visitor signs up as "Fan123" and someone else is "fan123"
- **THEN** the username counts as taken

## ADDED Requirements

### Requirement: Feedback privacy setting
For a signed-in user, `/account/settings` SHALL show a "Privacy" section with a "Show my feedback publicly" switch and a link to their own user page. The switch SHALL be off for every account until its user turns it on, and SHALL be saved to the account. If saving fails, the switch SHALL go back and the user SHALL be told. Signed-out visitors SHALL NOT see the section.

#### Scenario: Existing account
- **WHEN** a user who never touched the switch opens their settings
- **THEN** the switch is off

#### Scenario: Turning it on
- **WHEN** the user turns the switch on
- **THEN** their feedback is shown on their user page, and the switch is on when they sign in on another device

#### Scenario: Saving fails
- **WHEN** the user presses the switch and the change cannot be saved
- **THEN** the switch returns to its earlier position and the user sees an error message
