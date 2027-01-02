# Spec Delta

## ADDED Requirements

### Requirement: Multi sounds belong to admins
Only callers whose profile role is admin or superadmin SHALL be able to read, add, change or delete multi sound entries.

#### Scenario: Visitor reads entries
- **WHEN** a caller with no session, or a signed-in user with role `user`, requests the multi sounds
- **THEN** no entry is returned

#### Scenario: Plain user adds an entry
- **WHEN** a signed-in user with role `user` inserts an entry
- **THEN** the insert is refused

#### Scenario: Admin deletes an entry
- **WHEN** an admin who is not a superadmin deletes an entry
- **THEN** the entry is removed
