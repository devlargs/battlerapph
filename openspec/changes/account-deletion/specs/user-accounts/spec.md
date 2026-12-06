# Spec Delta

## ADDED Requirements

### Requirement: Self-service account deletion
A signed-in user with role `user` SHALL be able to delete their own account from `/account/settings`. They SHALL confirm by typing their current username exactly; until it matches, deletion SHALL NOT be possible.

#### Scenario: Confirmed deletion
- **WHEN** a signed-in user types their username and confirms "Delete account"
- **THEN** their account is deleted, they are signed out, and they see "Your account has been deleted"

#### Scenario: Wrong confirmation
- **WHEN** the typed text does not match the user's username
- **THEN** the delete button stays disabled and nothing is deleted

#### Scenario: Deleted account signs in again
- **WHEN** someone tries to sign in with a deleted account's email and old password
- **THEN** sign-in fails as for an unknown account

### Requirement: Deletion acts only on the caller
The deletion service SHALL delete only the account of the session that calls it and SHALL ignore any user id in the request. Calls without a valid session SHALL be refused with 401.

#### Scenario: Request names another user
- **WHEN** a signed-in user calls the deletion service with another user's id in the body
- **THEN** only the caller's own account is deleted

#### Scenario: No session
- **WHEN** the deletion service is called without a session
- **THEN** the response is 401 and nothing is deleted

### Requirement: Staff cannot delete themselves
A caller whose role is admin or superadmin SHALL NOT be able to delete their own account. The service SHALL refuse with `account_delete_staff`, and the site SHALL show "Ask a superadmin to change your role before deleting your account."

#### Scenario: Admin tries to delete
- **WHEN** an admin confirms deleting their own account
- **THEN** nothing is deleted and the admin sees "Ask a superadmin to change your role before deleting your account."

### Requirement: What deletion removes
Deleting an account SHALL remove its sign-in identity, its profile and every annotation it wrote. Feedback it sent SHALL stay but lose its author and its recorded IP address. Content records it created or edited SHALL stay, with the creator or editor left empty.

#### Scenario: Annotations removed
- **WHEN** a user who wrote annotations deletes their account
- **THEN** none of those annotations are shown on any battle

#### Scenario: Feedback anonymised
- **WHEN** a user who sent feedback deletes their account
- **THEN** the feedback is still listed for admins, with no author and no IP address

### Requirement: Apple sign-in revoked on deletion
When the deleted account has an Apple sign-in, the service SHALL revoke the app's Apple authorisation for it, so a later Apple sign-in starts a fresh account. If revocation fails, the account SHALL still be deleted and the failure logged.

#### Scenario: Apple user deletes their account
- **WHEN** a user who signed up with Apple deletes their account
- **THEN** the account is deleted and Apple no longer lists Battle Rap PH among that Apple ID's sign-ins
