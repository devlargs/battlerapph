# Spec delta: user-accounts

## ADDED Requirements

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
