# Spec Delta

## MODIFIED Requirements

### Requirement: Setting a user's password
An admin SHALL be able to set a new password (8–200 characters) for another account from the Users page, so a user who forgot their password can sign in with it at once. A superadmin MAY set it for any other account; an admin who is not a superadmin only for accounts with the `user` role. The console SHALL not offer the action on rows the caller may not change, and the set-password action SHALL refuse the caller's own account.

#### Scenario: Admin resets a user's password
- **WHEN** an admin sets a new 10-character password for an account with the `user` role
- **THEN** the password is changed and the user can sign in with it

#### Scenario: Admin targets another admin
- **WHEN** an admin who is not a superadmin sets the password of an `admin` or `superadmin` account
- **THEN** the request is refused with a 403 error

#### Scenario: Superadmin resets an admin's password
- **WHEN** a superadmin sets the password of another admin account
- **THEN** the password is changed

#### Scenario: Short password
- **WHEN** an admin sets a 6-character password
- **THEN** the request is refused

#### Scenario: Own account
- **WHEN** an admin or superadmin calls the set-password action with their own account
- **THEN** the request is refused with a 400 error

#### Scenario: Signed-in user who is not an admin
- **WHEN** a user with the `user` role calls the set-password action
- **THEN** the request is refused with a 403 error

## ADDED Requirements

### Requirement: Superadmin sets their own password
A superadmin SHALL be able to set a new password (8–72 characters) for their own account from their own row on the Users page, and SHALL stay signed in. An admin who is not a superadmin SHALL NOT be offered this for their own account.

#### Scenario: Own account
- **WHEN** a superadmin presses "Set password" on their own row and submits a valid new password with a matching confirmation
- **THEN** their own password is changed, they stay signed in and see "Your password has been changed"

#### Scenario: Own password refused
- **WHEN** the auth service refuses a superadmin's new password, for example because it equals the current one
- **THEN** the window stays open, the reason is shown and the password is unchanged

#### Scenario: Admin's own row
- **WHEN** an admin who is not a superadmin views their own row
- **THEN** no Set password button is shown
