## ADDED Requirements

### Requirement: Setting a user's password
An admin SHALL be able to set a new password (8–200 characters) for another account from the Users page, so a user who forgot their password can sign in with it at once. A superadmin MAY set it for any other account; an admin who is not a superadmin only for accounts with the `user` role. Setting your own password here SHALL be refused, and the console SHALL not offer the action on your own row or on rows the caller may not change.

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
- **WHEN** an admin or superadmin asks to set their own password from the Users page
- **THEN** the request is refused with a 400 error and the console shows no Set password button on their own row

#### Scenario: Signed-in user who is not an admin
- **WHEN** a user with the `user` role calls the set-password action
- **THEN** the request is refused with a 403 error
