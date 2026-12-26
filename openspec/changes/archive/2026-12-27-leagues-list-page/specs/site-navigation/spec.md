## MODIFIED Requirements

### Requirement: Footer
The footer SHALL link to Emcees, Battles, Events, Tournaments, Venues and Leagues, in that order, and to the `/about`, `/contact`, `/terms` and `/privacy` pages. Every one SHALL be a plain link that works without scripts.

#### Scenario: Opening Submissions
- **WHEN** a visitor clicks Contact in the footer
- **THEN** the `/contact` page opens showing the contact form, and no email address

#### Scenario: Opening About
- **WHEN** a visitor clicks About in the footer of any page
- **THEN** the `/about` page opens

#### Scenario: Opening Privacy
- **WHEN** a visitor clicks Privacy in the footer
- **THEN** the `/privacy` page opens

#### Scenario: Opening Leagues
- **WHEN** a visitor clicks Leagues, below Venues in the footer
- **THEN** the `/leagues` page opens
