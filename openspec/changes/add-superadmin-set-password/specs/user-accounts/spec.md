# Spec Delta

## ADDED Requirements

### Requirement: Superadmin sets their own password
`/account/settings` SHALL show a "Password" section only when the signed-in account's role is `superadmin`. The section SHALL show a "Set new password" button that opens a form with a new password (8 to 72 characters) and a matching confirmation. Saving SHALL change the password of the signed-in account only; the form SHALL NOT offer or accept another account. "Cancel" SHALL close the form and forget what was typed.

#### Scenario: Superadmin sets a new password
- **WHEN** a superadmin submits a valid new password with a matching confirmation
- **THEN** their own password is changed, the form closes, they stay signed in and see "Your password has been changed"

#### Scenario: Admin or plain user
- **WHEN** a signed-in user with the role `admin` or `user` opens `/account/settings`
- **THEN** no "Password" section is shown

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor opens `/account/settings`
- **THEN** no "Password" section is shown

#### Scenario: Short password
- **WHEN** a superadmin submits a 7-character password
- **THEN** the form shows "Password must be at least 8 characters" and nothing is sent

#### Scenario: Mismatched passwords
- **WHEN** the new password and its confirmation differ
- **THEN** the form shows "Passwords do not match" and nothing is sent

#### Scenario: Password refused
- **WHEN** the auth service refuses the new password, for example because it equals the current one
- **THEN** the form stays open with the reason and the password is unchanged

#### Scenario: Form cancelled
- **WHEN** a superadmin presses "Cancel" in the open form
- **THEN** the form closes, nothing is sent, keyboard focus returns to "Set new password", and the fields are empty when the form is opened again
