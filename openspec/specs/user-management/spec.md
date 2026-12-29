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

### Requirement: Blocking accounts
An admin SHALL be able to block and unblock another account from the Users page, after confirming. A superadmin MAY block any other account; an admin who is not a superadmin only accounts with the `user` role. Nobody SHALL be able to block their own account. The database SHALL enforce these rules, and the console SHALL not offer the action where it would be refused. What the account contributed SHALL stay as it is.

#### Scenario: Admin blocks a user
- **WHEN** an admin presses Block on an account with the `user` role and confirms
- **THEN** the account is blocked, all its sessions are ended and the row is marked "Blocked"

#### Scenario: Admin cancels
- **WHEN** an admin presses Block and then Cancel
- **THEN** nothing changes

#### Scenario: Admin targets another admin
- **WHEN** an admin who is not a superadmin asks to block an `admin` or `superadmin` account
- **THEN** the request is refused

#### Scenario: Own account
- **WHEN** a superadmin asks to block their own account
- **THEN** the request is refused, and their own row shows no Block button

#### Scenario: Plain user
- **WHEN** a user with the `user` role asks to block or unblock an account, or edits their own blocked state
- **THEN** the request is refused

#### Scenario: Unblocking
- **WHEN** an admin presses Unblock on a blocked account they may block and confirms
- **THEN** the account can sign in again with the password or provider it had, and the "Blocked" mark is gone
