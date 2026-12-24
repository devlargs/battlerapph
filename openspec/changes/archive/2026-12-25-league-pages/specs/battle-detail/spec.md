## MODIFIED Requirements

### Requirement: Battle header
The page SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), a link back to all battles, and a "Copy link" button that copies the address and confirms "Link copied to clipboard". The league SHALL link to its league page, the event to its event page, each emcee name in the heading to that emcee's profile, and "All battles" to `/battles`; these SHALL be links in the page as first served, not only after it loads.

#### Scenario: Copying the link
- **WHEN** a visitor clicks "Copy link"
- **THEN** the page address is copied and the confirmation toast appears

#### Scenario: Opening the event from a battle
- **WHEN** a visitor clicks the event name above the battle heading
- **THEN** that event's page opens

#### Scenario: Opening the league's events
- **WHEN** a visitor clicks the league name above the battle heading
- **THEN** that league's page opens

#### Scenario: Emcee in the heading
- **WHEN** a visitor clicks an emcee's name in the "A vs B" heading
- **THEN** that emcee's profile opens

#### Scenario: Links in the served page
- **WHEN** a crawler fetches a battle page without running scripts
- **THEN** the page contains links to `/battles`, the event page and each emcee's profile
