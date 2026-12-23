## MODIFIED Requirements

### Requirement: Header navigation
The header SHALL show the Battle Rap PH logo and links to Home, Emcees, Battles, Events, Locations and Trivia, marking the link whose section matches the first part of the current path. On narrow screens the links SHALL move into a menu drawer that closes with Esc.

#### Scenario: Active section
- **WHEN** a visitor is on `/emcees/some-emcee`
- **THEN** the Emcees link is marked active

#### Scenario: Trivia section
- **WHEN** a visitor is on `/trivia/some-entry`
- **THEN** the Trivia link is marked active

### Requirement: Footer
The footer SHALL link to Emcees, Battles, Events, Venues, Trivia and Stats, offer About and Submissions buttons that open text dialogs closable with Esc or a backdrop click, and link to the `/terms` and `/privacy` pages.

#### Scenario: Opening Submissions
- **WHEN** a visitor clicks Submissions in the footer
- **THEN** a dialog opens showing the submissions email address

#### Scenario: Opening Privacy
- **WHEN** a visitor clicks Privacy in the footer
- **THEN** the `/privacy` page opens
