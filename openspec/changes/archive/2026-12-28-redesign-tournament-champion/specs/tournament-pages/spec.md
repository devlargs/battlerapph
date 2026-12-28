## ADDED Requirements

### Requirement: Champion opens the emcee's profile
In a tournament page's details, a shown champion SHALL stand apart from the other facts, directly under the tournament's name, and its picture and name together SHALL link to that emcee's profile. Each emcee of a winning 2 on 2 team SHALL have their own link. The link SHALL look clickable without hovering and be in the page as first served. While the champion is shown as "Hidden" or "—", it SHALL be plain text among the other facts.

#### Scenario: Opening the champion
- **WHEN** a visitor on a tournament won by Steven clicks Steven's picture or name in the page's details
- **THEN** Steven's emcee page opens

#### Scenario: Winning team
- **WHEN** a 2 on 2 tournament has a champion
- **THEN** each of the two emcees links to their own page

#### Scenario: Hidden champion
- **WHEN** a visitor with Hide results on opens a decided tournament
- **THEN** the details read "Hidden" for the champion and link to no emcee
