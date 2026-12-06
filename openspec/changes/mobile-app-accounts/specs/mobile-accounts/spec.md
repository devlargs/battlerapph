# Spec Delta

## Purpose

Defines how people sign up, sign in, stay signed in and sign out in the Battle Rap PH mobile app on Android and iOS, and what the app shows about the signed-in user.

## ADDED Requirements

### Requirement: Shared accounts with the website
The app SHALL use the same accounts as the website. An account created in either place SHALL sign in in the other, and the server-side rules of `user-accounts` (generated usernames, the `user` role on sign-up, profile ownership, minimum password length) SHALL apply to sign-ups from the app.

#### Scenario: Website account in the app
- **WHEN** a person who signed up on the website signs in to the app with the same email and password
- **THEN** they are signed in as the same user, with the same username

#### Scenario: App sign-up claims admin
- **WHEN** a sign-up from the app carries a role of admin
- **THEN** the created profile has role `user`

### Requirement: Sign-in entry point
A signed-out user SHALL be able to reach a sign-in screen from anywhere in the app, offering "Sign in" and "Create account", each with Google and email/password.

#### Scenario: Opening sign-in
- **WHEN** a signed-out user taps the sign-in entry
- **THEN** the sign-in screen opens on "Sign in"

### Requirement: Email and password sign-in
A user SHALL be able to sign in with email and password. A valid email and a non-empty password are required before submitting.

#### Scenario: Successful sign-in
- **WHEN** a user submits correct credentials
- **THEN** they are signed in, returned to the screen they came from, and see "Successfully logged in"

#### Scenario: Wrong password
- **WHEN** a user submits a wrong password
- **THEN** they stay signed out and see an error message

#### Scenario: Invalid email
- **WHEN** the email field does not hold a valid email
- **THEN** the form does not submit

### Requirement: Account creation
A user SHALL be able to create an account with first name, last name, username, email, a password of at least 8 characters and a matching confirmation, and SHALL be signed in immediately with no email confirmation step.

#### Scenario: Successful sign-up
- **WHEN** a user submits a valid form with an unused username
- **THEN** they are signed in and see "Account created successfully"

#### Scenario: Mismatched passwords
- **WHEN** the password and confirmation differ
- **THEN** the form shows "Passwords do not match" and does not submit

#### Scenario: Short password
- **WHEN** the password has fewer than 8 characters
- **THEN** the form does not submit

### Requirement: Taken username
When the chosen username is already taken, sign-up SHALL still succeed with a generated username, and the app SHALL tell the user so.

#### Scenario: Username taken
- **WHEN** a user signs up with a username someone else has
- **THEN** the account is created and the user sees "Account created. That username was taken, so we picked one for you."

### Requirement: Google sign-in
A user SHALL be able to sign in or sign up with Google and land back in the app on the screen they started from, signed in, with their name and picture taken from the Google profile.

#### Scenario: Google user returns
- **WHEN** a user completes Google sign-in
- **THEN** the app is in front again, on the screen they left, and they are signed in

#### Scenario: Google sign-in cancelled
- **WHEN** a user closes the Google sign-in before finishing
- **THEN** they stay signed out on the screen they left, and no error is shown

### Requirement: Session survives restarts
A signed-in session SHALL persist across app restarts and refresh itself, and SHALL be stored in the device's secure storage, not in plain app storage.

#### Scenario: Reopening the app
- **WHEN** a signed-in user force-quits and reopens the app
- **THEN** they are still signed in

#### Scenario: Expired session
- **WHEN** the stored session can no longer be refreshed
- **THEN** the app treats the user as signed out without crashing

### Requirement: Signed-in indicator and sign-out
When signed in, the app SHALL show the user's display name (username, else full name, else email) where the sign-in entry was, leading to the account screen, which SHALL offer "Sign out".

#### Scenario: Display name
- **WHEN** a user with username "fan123" is signed in
- **THEN** the app shows "FAN123" in place of the sign-in entry

#### Scenario: Sign out
- **WHEN** a signed-in user taps "Sign out"
- **THEN** they are signed out, the stored session is removed, and they see "Successfully logged out"

### Requirement: Theme setting
The app SHALL let anyone, signed in or not, choose System, Light or Dark. System follows the device setting. The choice SHALL be kept on the device across restarts.

#### Scenario: Choosing light
- **WHEN** a user chooses Light
- **THEN** the app switches to the light theme and keeps it after a restart

#### Scenario: Following the device
- **WHEN** the choice is System and the device switches to dark mode
- **THEN** the app switches to the dark theme
