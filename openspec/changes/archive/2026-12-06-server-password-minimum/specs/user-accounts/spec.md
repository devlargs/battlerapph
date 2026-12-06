## ADDED Requirements

### Requirement: Server-enforced password minimum
The auth service SHALL reject any email sign-up or password change whose password is shorter than 8 characters, whether or not the request comes from the site's form.

#### Scenario: Scripted sign-up with a short password
- **WHEN** a sign-up request with a 7-character password is sent straight to the auth service
- **THEN** it fails with `weak_password` and no account is created
