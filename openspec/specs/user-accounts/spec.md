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
Visitors SHALL be able to create an account with first name, last name, a username that follows the username rule, email, password (at least 8 characters) and matching confirmation, and SHALL be signed in immediately with no email confirmation step. The auth service SHALL return a session in its answer to the sign-up request.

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
When the chosen username is already taken, with or without the same capitals, sign-up SHALL still succeed, keeping a generated username, and SHALL tell the user so.

#### Scenario: Username taken
- **WHEN** a visitor signs up with a username someone else has
- **THEN** the account is created and the visitor sees "Account created. That username was taken, so we picked one for you."

#### Scenario: Same username in other capitals
- **WHEN** a visitor signs up as "Fan123" and someone else is "fan123"
- **THEN** the username counts as taken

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
A user SHALL be able to read and update only their own profile, but SHALL NOT change their id, role, email or sign-in method. Others SHALL see only a user's username, names and picture, and the user's feedback while the user shares it.

#### Scenario: User changes own role
- **WHEN** a user updates their own role to admin
- **THEN** the update fails with `profile_role_locked`

#### Scenario: User changes own first name
- **WHEN** a user updates their own first name
- **THEN** the change is stored

### Requirement: Signed-in header
When signed in, the header SHALL show a circular avatar that opens the account menu, plus a "Sign out" button, and SHALL NOT show the username as text. The avatar SHALL be the user's profile picture when they have one. Otherwise, or when the picture fails to load, it SHALL show capital initials: the first letter of the first name followed by the first letter of the surname; when only one of the two is set, that name's first letter; when neither is set, the first letter of the email. The avatar SHALL be announced to assistive technology as "Account menu", open or closed. In the small-screen menu the avatar SHALL appear beside the words "Account Settings", followed by "Preferences" and "Feedbacks".

#### Scenario: Sign out
- **WHEN** a signed-in user clicks "Sign out"
- **THEN** they are signed out and see "Successfully logged out"

#### Scenario: User with a profile picture
- **WHEN** a signed-in user whose profile has a picture opens any page
- **THEN** the header shows that picture in a circle and no username text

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

### Requirement: Server-enforced password minimum
The auth service SHALL reject any email sign-up or password change whose password is shorter than 8 characters, whether or not the request comes from the site's form.

#### Scenario: Scripted sign-up with a short password
- **WHEN** a sign-up request with a 7-character password is sent straight to the auth service
- **THEN** it fails with `weak_password` and no account is created

### Requirement: Account settings title
`/account/settings` SHALL have the title "Settings | Battle Rap PH", `/account/preferences` "Preferences | Battle Rap PH" and `/account/feedbacks` "Feedbacks | Battle Rap PH".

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

### Requirement: Feedback privacy setting
For a signed-in user, `/account/preferences` SHALL show a "Privacy" section with a "Show my feedback publicly" switch and a link to their own user page. The switch SHALL be on for a new account until its user turns it off, and SHALL be saved to the account. Accounts created before sharing became the default SHALL keep the setting they had. If saving fails, the switch SHALL go back and the user SHALL be told. Signed-out visitors SHALL NOT see the section.

#### Scenario: New account
- **WHEN** a user who just signed up opens their preferences
- **THEN** the switch is on

#### Scenario: Existing account
- **WHEN** a user whose account is older than the new default, and who never touched the switch, opens their preferences
- **THEN** the switch is off and their feedback stays private

#### Scenario: Turning it on
- **WHEN** the user turns the switch on
- **THEN** their feedback is shown on their user page, and the switch is on when they sign in on another device

#### Scenario: Turning it off
- **WHEN** the user turns the switch off
- **THEN** their user page shows no feedback the next time it is loaded

#### Scenario: Saving fails
- **WHEN** the user presses the switch and the change cannot be saved
- **THEN** the switch returns to its earlier position and the user sees an error message

### Requirement: Account menu
Pressing the header avatar SHALL open a menu with links, in order, to "Account Settings" (`/account/settings`), "Preferences" (`/account/preferences`) and "Feedbacks" (`/account/feedbacks`), without leaving the page. The current page's link SHALL be marked. The menu SHALL close when a link is followed, when the avatar is pressed again, when the visitor presses or moves focus outside it, and on Escape, which SHALL return focus to the avatar.

#### Scenario: Opening the menu
- **WHEN** a signed-in user presses the avatar
- **THEN** the three links appear and the page does not change

#### Scenario: Following a link
- **WHEN** the user presses "Preferences" in the menu
- **THEN** `/account/preferences` opens and the menu is closed

#### Scenario: Escape
- **WHEN** the menu is open and the user presses Escape
- **THEN** the menu closes and keyboard focus is on the avatar

### Requirement: Account settings sections
For a signed-in user, `/account/settings` SHALL show their picture, username, password and account deletion, in that order. Signed-out visitors SHALL be asked to log in, SHALL see how to delete an account, and SHALL be offered a link to the preferences.

#### Scenario: Signed out
- **WHEN** a signed-out visitor opens `/account/settings`
- **THEN** they see a way to log in and the account deletion steps, and no form

### Requirement: Profile picture
A signed-in user SHALL be able to upload a picture from their device and to remove the one they have. The picture SHALL be cropped to a centred square and shrunk before it is sent, and SHALL show in the header at once. A file that does not open as a picture SHALL be refused with a message. Only the owner SHALL be able to add or remove files in their own place; files SHALL be webp, jpeg or png of at most 1 MiB, at most 5 per account. Replaced and removed uploads SHALL be deleted.

#### Scenario: Uploading a picture
- **WHEN** a signed-in user picks a photo
- **THEN** the settings page and the header show it, cropped to a square, and it is there on their other devices

#### Scenario: Not a picture
- **WHEN** the user picks a file that does not open as a picture
- **THEN** nothing is sent, the current picture stays and they are told to try another file

#### Scenario: Removing the picture
- **WHEN** the user presses "Remove"
- **THEN** the header shows their initials and the uploaded file is deleted

#### Scenario: Another user's place
- **WHEN** a signed-in user sends a file to another user's place
- **THEN** it is refused

### Requirement: Username rule
A username chosen at sign-up or changed later SHALL be 3 to 30 letters, digits, dots, dashes or underscores, starting with a letter or a digit. The database SHALL refuse any other when its owner changes it. Usernames from before this rule SHALL stay valid until they are changed.

#### Scenario: Space in a username
- **WHEN** someone types "fan 123" as a username
- **THEN** the form says which characters are allowed and nothing is sent

#### Scenario: Older username
- **WHEN** a user whose username has a space changes another setting
- **THEN** the setting is saved and the username stays

### Requirement: Changing the username
A signed-in user SHALL be able to change their username on `/account/settings`. A username someone else has, in any capitals, SHALL be refused with "That username is taken." The form SHALL say that the address of their public page changes with it.

#### Scenario: New username
- **WHEN** a user saves an unused username
- **THEN** it is shown on their public page and next to what they posted, and they are told it was saved

#### Scenario: Taken username
- **WHEN** a user saves a username someone else has
- **THEN** they see "That username is taken." and keep the old one

### Requirement: Changing the password
A user who signs in with email SHALL be able to change their password by giving the current one, a new one of at least 8 characters and the same again. A wrong current password SHALL be refused. After the change the user SHALL stay signed in on this device and be signed out on their others. A user who signs in through Google SHALL be told that there is no password to change here.

#### Scenario: Password changed
- **WHEN** the user gives the right current password and a valid new one twice
- **THEN** they see "Password changed", stay signed in, and only the new password works from then on

#### Scenario: Wrong current password
- **WHEN** the current password is wrong
- **THEN** they see "That is not your current password." and the password stays the same

#### Scenario: Google account
- **WHEN** a user who signs in with Google opens the settings
- **THEN** the password section says they sign in with Google and shows no form

### Requirement: Account deletion address
`/account/settings#delete-account` SHALL open the settings at the "Delete account" section, signed in or not. For a visitor who is not signed in, the section SHALL name Battle Rap PH, list the steps to delete an account, say what is deleted and what is kept, offer to log in, and give a contact address for people who cannot. This text SHALL be in the server's HTML.

#### Scenario: Opened from an app store
- **WHEN** a signed-out visitor opens `/account/settings#delete-account`
- **THEN** the page is at the "Delete account" section, which shows the steps, what is deleted and kept, and "Log in"

#### Scenario: Opened signed in
- **WHEN** a signed-in user opens `/account/settings#delete-account`
- **THEN** the page is at the "Delete account" section with its "Delete account" button

### Requirement: Pictures go with the account
Deleting an account, by its owner or by a superadmin, SHALL delete the pictures it uploaded. If they cannot be deleted, the account SHALL be kept and the caller told to try again.

#### Scenario: Deleting an account with a picture
- **WHEN** a user who uploaded a picture deletes their account
- **THEN** the picture's file is gone from storage

### Requirement: Preferences page
`/account/preferences` SHALL let the visitor pick the site theme (System, Light or Dark), where System follows the device and falls back to dark. Each of the three SHALL be remembered on the device. With no saved choice, Dark SHALL be shown as selected. It SHALL work signed in and signed out.

#### Scenario: Choosing light
- **WHEN** the visitor chooses Light
- **THEN** the site switches to the light theme and keeps it on later visits

#### Scenario: Choosing System
- **WHEN** the visitor chooses System on a device set to light
- **THEN** the site switches to the light theme and keeps following the device on later visits

#### Scenario: Nothing chosen yet
- **WHEN** a visitor who never picked a theme opens `/account/preferences`
- **THEN** Dark is shown as the selected theme

### Requirement: Feedbacks page
For a signed-in user, `/account/feedbacks` SHALL list their feedback with its status (Pending, Approved, Rejected, Withdrawn), filters for All, Pending, Approved, Rejected and Withdrawn, and a Withdraw control on pending items that asks for confirmation first. The list SHALL show 20 items per page; when there is more than one page it SHALL show the number of items, Prev and Next controls and the current page out of the total. Changing the filter SHALL return to page 1. Signed-out visitors SHALL be asked to log in instead. Every form that says a suggestion was sent for review SHALL link to this page.

#### Scenario: Seeing a rejected correction
- **WHEN** an admin rejected a user's line correction and the user opens their feedbacks
- **THEN** that correction is listed as Rejected with the battle it was for

#### Scenario: Withdrawing an item
- **WHEN** a user presses Withdraw on a pending item and confirms
- **THEN** the item shows as Withdrawn and no longer offers Withdraw

#### Scenario: No feedback yet
- **WHEN** a signed-in user who never sent feedback opens their feedbacks
- **THEN** the page says they have not sent any corrections yet and how to send one

#### Scenario: Paging through a long history
- **WHEN** a user with 45 feedback items opens their feedbacks and presses Next
- **THEN** they see items 21 to 40, the bar reads page 2 of 3, and both Prev and Next are available

#### Scenario: One page only
- **WHEN** a user has 20 or fewer items under the current filter
- **THEN** no pagination bar is shown

#### Scenario: Filter resets the page
- **WHEN** a user on page 3 picks the Approved filter
- **THEN** they see page 1 of their approved items

#### Scenario: Signed out
- **WHEN** a signed-out visitor opens `/account/feedbacks`
- **THEN** they are asked to log in to see what they sent

### Requirement: Usernames keep their capitals
Wherever a username is shown, it SHALL be written exactly as its owner typed it, whatever the style of the text around it. The address of a user's page SHALL stay lowercase.

#### Scenario: Mixed capitals
- **WHEN** a visitor opens the page of the user "myUsernameXD"
- **THEN** the heading reads "myUsernameXD" and the address is `/user/myusernamexd`

#### Scenario: Lowercase name on a review
- **WHEN** the user "devlargs" reviewed a battle
- **THEN** the review is shown under "devlargs", not "DEVLARGS"

#### Scenario: Annotation author
- **WHEN** a visitor reads an annotation by "EiceUsernamE.99"
- **THEN** its author is shown as "EiceUsernamE.99"

### Requirement: Blocked accounts are shut out
A blocked account SHALL lose every session on every device the moment it is blocked. Until it is unblocked, every sign-in to it (password or provider) SHALL be refused, and every API request, picture upload and feedback made with a session from before the block SHALL be refused, even while its access token has not expired. A blocked admin SHALL lose admin rights the same way.

#### Scenario: Request with an old token
- **WHEN** a user is blocked and their open page sends a request with the access token it already had
- **THEN** the request is refused with a 403 error that names the block

#### Scenario: Refreshing the session
- **WHEN** a blocked user's device tries to refresh its session
- **THEN** no new session is given

#### Scenario: Signing in while blocked
- **WHEN** a blocked user submits their correct email and password on the website or the admin console
- **THEN** they stay signed out and read "This account has been blocked."

#### Scenario: Google while blocked
- **WHEN** a blocked user returns from Google to the website
- **THEN** they stay signed out and read "This account has been blocked."

### Requirement: Blocked users are signed out of open pages
A website page that is open and visible while its user is blocked SHALL sign itself out at its next request, on returning to the tab, or within about a minute, whichever comes first. It SHALL say "Your account has been blocked, so you have been signed out." once, and the person SHALL be able to go on browsing as a visitor. An open admin console SHALL return to its sign-in page at its next request.

#### Scenario: Reading while being blocked
- **WHEN** a signed-in user reads a battle page without touching it and an admin blocks them
- **THEN** within about a minute the page shows them as signed out with the message, and the battle stays readable

#### Scenario: Acting while being blocked
- **WHEN** a user is blocked and then presses like on an annotation
- **THEN** the like is not stored and they are signed out with the message
