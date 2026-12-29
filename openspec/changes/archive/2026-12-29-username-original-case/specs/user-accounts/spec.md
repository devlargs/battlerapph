# Spec delta: user-accounts

## ADDED Requirements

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
