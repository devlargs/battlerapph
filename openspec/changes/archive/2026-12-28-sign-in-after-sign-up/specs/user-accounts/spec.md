## MODIFIED Requirements

### Requirement: Email sign-up
Visitors SHALL be able to create an account with first name, last name, username, email, password (at least 8 characters) and matching confirmation, and SHALL be signed in immediately with no email confirmation step. The auth service SHALL return a session in its answer to the sign-up request.

#### Scenario: Successful sign-up
- **WHEN** a visitor submits a valid form with an unused username
- **THEN** they are signed in under that username and see "Account created successfully"

#### Scenario: Mismatched passwords
- **WHEN** the password and confirmation differ
- **THEN** the form shows "Passwords do not match" and does not submit

#### Scenario: Session comes with the sign-up
- **WHEN** a valid sign-up request is sent to the auth service
- **THEN** the answer contains a session and no confirmation email is needed
