## MODIFIED Requirements

### Requirement: Battle header
The page SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), a link back to all battles, and a "Copy link" button that copies the address and confirms "Link copied to clipboard". The league SHALL link to the event list filtered to that league, the event to its event page, each emcee name in the heading to that emcee's profile, and "All battles" to `/battles`; these SHALL be links in the page as first served, not only after it loads.

#### Scenario: Copying the link
- **WHEN** a visitor clicks "Copy link"
- **THEN** the page address is copied and the confirmation toast appears

#### Scenario: Opening the event from a battle
- **WHEN** a visitor clicks the event name above the battle heading
- **THEN** that event's page opens

#### Scenario: Opening the league's events
- **WHEN** a visitor clicks the league name above the battle heading
- **THEN** the event list opens filtered to that league

#### Scenario: Emcee in the heading
- **WHEN** a visitor clicks an emcee's name in the "A vs B" heading
- **THEN** that emcee's profile opens

#### Scenario: Links in the served page
- **WHEN** a crawler fetches a battle page without running scripts
- **THEN** the page contains links to `/battles`, the event page and each emcee's profile

#### Scenario: Team battle heading
- **WHEN** a visitor opens the 2 vs 2 battle "Loonie/Abra vs Tipsy D/Third D"
- **THEN** the heading and the transcript title use the battle name, not two of its emcees against each other

### Requirement: Emcee cards
The page SHALL show each emcee with picture, name linking to their profile, their overall win–loss record and short description. When the battle has exactly two emcees the cards SHALL be shown as "Head to head", one against the other; otherwise they SHALL be shown together under "Emcees" with no "vs", because the archive does not record which emcees were on the same side.

#### Scenario: Visiting an emcee
- **WHEN** a visitor clicks an emcee's name
- **THEN** that emcee's profile opens

#### Scenario: Team battle cards
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees
- **THEN** the page shows all four emcee cards under "Emcees" and no "Head to head" pairing

## ADDED Requirements

### Requirement: Picks only for one-on-one battles
The community vote and the visitor's own round scorecard picks SHALL be offered only when the battle has exactly two emcees.

#### Scenario: One-on-one battle
- **WHEN** a visitor opens a battle with two emcees
- **THEN** they can vote for either emcee and pick a round winner on their scorecard

#### Scenario: Team battle
- **WHEN** a visitor opens a 2 vs 2 battle
- **THEN** the page shows no community vote and no scorecard round picks
