# user-accounts Specification

## Purpose
Defines how people create accounts, sign in and out of the public site, and what the system stores and shows about them.

## Requirements

### Requirement: Account dialog
Signed-out visitors SHALL be able to open an account dialog from the header "Log in" button, with "Sign in" and "Create account" tabs, each offering Google and email/password.

#### Scenario: Opening the dialog
- **WHEN** a signed-out visitor clicks "Log in"
- **THEN** the account dialog opens on the sign-in tab

### Requirement: Email sign-in
Visitors SHALL be able to sign in with email and password. A valid email and a non-empty password are required before submitting.

#### Scenario: Successful sign-in
- **WHEN** a visitor submits correct credentials
- **THEN** they are signed in and see "Successfully logged in"

#### Scenario: Wrong password
- **WHEN** a visitor submits a wrong password
- **THEN** they stay signed out and see an error message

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

### Requirement: Taken username fallback
When the chosen username is already taken, sign-up SHALL still succeed, keeping a generated username, and SHALL tell the user so.

#### Scenario: Username taken
- **WHEN** a visitor signs up with a username someone else has
- **THEN** the account is created and the visitor sees "Account created. That username was taken, so we picked one for you."

### Requirement: Generated usernames
Every new account SHALL get a generated username: the email's local part reduced to lowercase letters and digits, at most 10 characters (or "battlerapper" when that leaves fewer than 3), followed by three digits, made unique.

#### Scenario: Short email
- **WHEN** an account is created for `fan@example.com`
- **THEN** its generated username is "fan" followed by three digits

### Requirement: Google sign-in
Visitors SHALL be able to sign in or sign up with Google and return to the page they started from, with their name and picture taken from the Google profile.

#### Scenario: Google user returns
- **WHEN** a visitor completes Google sign-in
- **THEN** they are back on the page they left, signed in

### Requirement: New accounts are plain users
Every new account SHALL get the role `user`, whatever the sign-up request contains.

#### Scenario: Sign-up claims admin
- **WHEN** a sign-up request includes a role of admin in its metadata
- **THEN** the created profile has role `user`

### Requirement: Profile privacy and edits
A user SHALL be able to read and update only their own profile, but SHALL NOT change their id, role, email or sign-in method. Others SHALL see only a user's username, names and picture.

#### Scenario: User changes own role
- **WHEN** a user updates their own role to admin
- **THEN** the update fails with `profile_role_locked`

#### Scenario: User changes own first name
- **WHEN** a user updates their own first name
- **THEN** the change is stored

### Requirement: Signed-in header
When signed in, the header SHALL show a circular avatar linking to account settings, plus a "Sign out" button, and SHALL NOT show the username as text. The avatar SHALL be the user's profile picture when they have one. Otherwise, or when the picture fails to load, it SHALL show capital initials: the first letter of the first name followed by the first letter of the surname; when only one of the two is set, that name's first letter; when neither is set, the first letter of the email. The avatar link SHALL be announced to assistive technology as "Account settings". In the small-screen menu the avatar SHALL appear beside the words "Account settings".

#### Scenario: Sign out
- **WHEN** a signed-in user clicks "Sign out"
- **THEN** they are signed out and see "Successfully logged out"

#### Scenario: User with a profile picture
- **WHEN** a signed-in user whose profile has a picture opens any page
- **THEN** the header shows that picture in a circle, linking to account settings, and no username text

#### Scenario: User with a name and no picture
- **WHEN** a signed-in user named Ralph Largo with no profile picture opens any page
- **THEN** the header shows a circle with "RL"

#### Scenario: User with only a first name
- **WHEN** a signed-in user with first name Ralph, no surname and no picture opens any page
- **THEN** the header shows a circle with "R"

#### Scenario: User with no name and no picture
- **WHEN** a signed-in user with no first name, no surname, no picture and the email fan@example.com opens any page
- **THEN** the header shows a circle with "F"

#### Scenario: Picture fails to load
- **WHEN** a signed-in user's profile picture cannot be loaded
- **THEN** the header shows their initials instead of a broken picture

### Requirement: Account settings page
`/account/settings` SHALL let the visitor pick the site theme (System, Light or Dark), where System follows the device and falls back to dark. Each of the three SHALL be remembered on the device. With no saved choice, Dark SHALL be shown as selected.

#### Scenario: Choosing light
- **WHEN** the visitor chooses Light
- **THEN** the site switches to the light theme and keeps it on later visits

#### Scenario: Choosing System
- **WHEN** the visitor chooses System on a device set to light
- **THEN** the site switches to the light theme and keeps following the device on later visits

#### Scenario: Nothing chosen yet
- **WHEN** a visitor who never picked a theme opens `/account/settings`
- **THEN** Dark is shown as the selected theme

### Requirement: Server-enforced password minimum
The auth service SHALL reject any email sign-up or password change whose password is shorter than 8 characters, whether or not the request comes from the site's form.

#### Scenario: Scripted sign-up with a short password
- **WHEN** a sign-up request with a 7-character password is sent straight to the auth service
- **THEN** it fails with `weak_password` and no account is created

### Requirement: Feedback on the settings page
For a signed-in user, `/account/settings` SHALL show a "Your feedback" section listing their feedback with its status (Pending, Approved, Rejected, Withdrawn), filters for All, Pending, Approved, Rejected and Withdrawn, and a Withdraw control on pending items that asks for confirmation first. The list SHALL show 20 items per page; when there is more than one page it SHALL show the number of items, Prev and Next controls and the current page out of the total. Changing the filter SHALL return to page 1. Signed-out visitors SHALL NOT see the section.

#### Scenario: Seeing a rejected correction
- **WHEN** an admin rejected a user's line correction and the user opens their settings
- **THEN** that correction is listed as Rejected with the battle it was for

#### Scenario: Withdrawing from settings
- **WHEN** a user presses Withdraw on a pending item and confirms
- **THEN** the item shows as Withdrawn and no longer offers Withdraw

#### Scenario: No feedback yet
- **WHEN** a signed-in user who never sent feedback opens their settings
- **THEN** the section says they have not sent any corrections yet and how to send one

#### Scenario: Paging through a long history
- **WHEN** a user with 45 feedback items opens their settings and presses Next
- **THEN** they see items 21 to 40, the bar reads page 2 of 3, and both Prev and Next are available

#### Scenario: One page only
- **WHEN** a user has 20 or fewer items under the current filter
- **THEN** no pagination bar is shown

#### Scenario: Filter resets the page
- **WHEN** a user on page 3 picks the Approved filter
- **THEN** they see page 1 of their approved items

### Requirement: Account settings title
`/account/settings` SHALL have the title "Settings | Battle Rap PH".

#### Scenario: Bookmarking settings
- **WHEN** a visitor bookmarks `/account/settings`
- **THEN** the bookmark is named "Settings | Battle Rap PH"

### Requirement: Account deletion form opens on request
The settings page SHALL show a signed-in user a "Delete account" button without the deletion warning or the username field. The warning, the username field and the final delete button SHALL appear only after the user presses that button, and the user SHALL be able to close them again with "Cancel".

#### Scenario: Settings page opened
- **WHEN** a signed-in user opens `/account/settings`
- **THEN** the "Delete account" section shows only a "Delete account" button, with no warning and no username field

#### Scenario: Form opened
- **WHEN** the user presses "Delete account"
- **THEN** the warning, the username field and a disabled final "Delete account" button appear, keyboard focus is in the username field, and nothing is deleted

#### Scenario: Form cancelled
- **WHEN** the user presses "Cancel" in the open form
- **THEN** the form closes, nothing is deleted, keyboard focus returns to the "Delete account" button, and the username field is empty when the form is opened again

#### Scenario: Deletion in progress
- **WHEN** the deletion has been sent and has not finished
- **THEN** "Cancel" is disabled

### Requirement: Sign-in state is shared between tabs
Signing in or out in one tab SHALL update the header of the site's other open tabs in the same browser without a reload, including tabs opened while signed out.

#### Scenario: Signing in from a second tab
- **WHEN** two tabs are open signed out and the visitor signs in on one
- **THEN** the other tab's header shows their name

#### Scenario: Signing out from a second tab
- **WHEN** two tabs are open signed in and the visitor signs out on one
- **THEN** the other tab's header shows Log in

### Requirement: Superadmin sets their own password
`/account/settings` SHALL show a "Password" section only when the signed-in account's role is `superadmin`. The section SHALL show a "Set new password" button that opens a form with a new password (8 to 72 characters) and a matching confirmation. Saving SHALL change the password of the signed-in account only; the form SHALL NOT offer or accept another account. "Cancel" SHALL close the form and forget what was typed.

#### Scenario: Superadmin sets a new password
- **WHEN** a superadmin submits a valid new password with a matching confirmation
- **THEN** their own password is changed, the form closes, they stay signed in and see "Your password has been changed"

#### Scenario: Admin or plain user
- **WHEN** a signed-in user with the role `admin` or `user` opens `/account/settings`
- **THEN** no "Password" section is shown

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor opens `/account/settings`
- **THEN** no "Password" section is shown

#### Scenario: Short password
- **WHEN** a superadmin submits a 7-character password
- **THEN** the form shows "Password must be at least 8 characters" and nothing is sent

#### Scenario: Mismatched passwords
- **WHEN** the new password and its confirmation differ
- **THEN** the form shows "Passwords do not match" and nothing is sent

#### Scenario: Password refused
- **WHEN** the auth service refuses the new password, for example because it equals the current one
- **THEN** the form stays open with the reason and the password is unchanged

#### Scenario: Form cancelled
- **WHEN** a superadmin presses "Cancel" in the open form
- **THEN** the form closes, nothing is sent, keyboard focus returns to "Set new password", and the fields are empty when the form is opened again
