# user-management Specification

## Purpose
Defines how admins and superadmins see user accounts and how superadmins create, delete and change the role of accounts.

## Requirements

### Requirement: User list
The Users page SHALL list accounts newest first with email, username, first and last name, role and picture.

#### Scenario: Viewing users
- **WHEN** an admin opens Users
- **THEN** accounts are listed newest first

### Requirement: Creating accounts
A superadmin SHALL be able to create an account with email, password (8–200 characters), first and last name and role (user, admin or superadmin). The account SHALL be usable at once without email confirmation.

#### Scenario: Admin who is not a superadmin
- **WHEN** an admin tries to create an account
- **THEN** the request is refused

#### Scenario: Short password
- **WHEN** a superadmin creates an account with a 6-character password
- **THEN** the request is refused

### Requirement: Deleting accounts
A superadmin SHALL be able to delete any other account, including other superadmins; deleting one's own account SHALL be refused. The console SHALL not offer Delete on your own row.

#### Scenario: Deleting yourself
- **WHEN** a superadmin asks to delete their own account
- **THEN** the request is refused with a 400 error

#### Scenario: Deleting another superadmin
- **WHEN** a superadmin deletes another superadmin's account
- **THEN** the account is deleted

### Requirement: Changing roles
Only a superadmin SHALL be able to change an account's role or email, and never their own role ("You cannot change your own role.").

#### Scenario: Admin changes a role
- **WHEN** an admin who is not a superadmin changes a user's role
- **THEN** the change is refused

### Requirement: Superadmin rows protected in the console
The console SHALL show no actions on superadmin rows to admins who are not superadmins.

#### Scenario: Admin views a superadmin row
- **WHEN** an admin views a superadmin's row
- **THEN** no edit or delete buttons are shown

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
