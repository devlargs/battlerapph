# Spec delta: user-management

## ADDED Requirements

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
