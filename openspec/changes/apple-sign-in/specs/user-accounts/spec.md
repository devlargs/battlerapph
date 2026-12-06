# Spec Delta

## MODIFIED Requirements

### Requirement: Account dialog
Signed-out visitors SHALL be able to open an account dialog from the header "Log in" button, with "Sign in" and "Create account" tabs, each offering Google, Apple and email/password.

#### Scenario: Opening the dialog
- **WHEN** a signed-out visitor clicks "Log in"
- **THEN** the account dialog opens on the sign-in tab

#### Scenario: Apple offered
- **WHEN** a signed-out visitor opens either tab of the account dialog
- **THEN** "Continue with Apple" is offered

## ADDED Requirements

### Requirement: Apple sign-in
Visitors SHALL be able to sign in or sign up with Apple and return to the page they started from. A new account SHALL take its name from Apple when Apple supplies one, and SHALL work even when its email is an Apple private relay address.

#### Scenario: Apple user returns
- **WHEN** a visitor completes Apple sign-in
- **THEN** they are back on the page they left, signed in

#### Scenario: Hidden email
- **WHEN** a visitor signs up with Apple and chooses to hide their email
- **THEN** an account is created with a generated username and role `user`, and they are signed in

#### Scenario: Same account in the app
- **WHEN** a person who signed up with Apple on the website signs in with Apple in the mobile app
- **THEN** they are signed in as the same user
