# Spec Delta

## MODIFIED Requirements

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
