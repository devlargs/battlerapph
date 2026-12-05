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
