## ADDED Requirements

### Requirement: Avatar on the user page
The user page SHALL show a circular avatar beside the username at the top. It SHALL be the user's profile picture when they have one. Otherwise, or when the picture fails to load, it SHALL show capital initials: the first letter of the first name and of the surname, or of the one that is set, and when neither is set, the first letter of the username. The avatar SHALL be decorative to assistive technology, since the username is next to it.

#### Scenario: User with a picture
- **WHEN** a visitor opens the page of a user whose profile has a picture
- **THEN** the picture is shown in a circle beside the username

#### Scenario: User with a name and no picture
- **WHEN** a visitor opens the page of Ralph Largo, who has no picture
- **THEN** the avatar shows "RL"

#### Scenario: User with no name and no picture
- **WHEN** a visitor opens the page of `fan123`, who has no names and no picture
- **THEN** the avatar shows "F" and the email is not revealed

#### Scenario: Picture fails to load
- **WHEN** the user's picture cannot be loaded
- **THEN** the avatar shows their initials instead of a broken picture
