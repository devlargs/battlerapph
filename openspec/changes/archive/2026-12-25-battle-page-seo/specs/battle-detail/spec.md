# battle-detail Delta

## ADDED Requirements

### Requirement: More from each emcee
The page SHALL list, for each emcee, their most viewed other battles under "More from <emcee>", with each battle's event, year and views: up to six per emcee, or up to three when the battle has more than two emcees. The battle itself and its other parts SHALL NOT be listed, and an emcee with no other battle SHALL have no list. The links SHALL be in the page as first served, and the lists SHALL NOT show who won.

#### Scenario: Two emcees with long histories
- **WHEN** a crawler fetches a one-on-one battle page whose emcees each have more than six other battles
- **THEN** the page links six other battles under each emcee, most viewed first

#### Scenario: First battle
- **WHEN** an emcee has no other battle in the archive
- **THEN** the page shows no "More from" list for them

## MODIFIED Requirements

### Requirement: Battle header
The page SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), a link back to all battles, and a "Copy link" button that copies the address and confirms "Link copied to clipboard". Above them it SHALL show a breadcrumb: Home, Events, the event and the battle, each but the last a link, or Home, Battles and the battle when it has no event. The league SHALL link to its league page, the event to its event page, each emcee name in the heading to that emcee's profile, and "All battles" to `/battles`; these SHALL be links in the page as first served, not only after it loads.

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

#### Scenario: Breadcrumb
- **WHEN** a visitor opens Damsa vs Towpher, held at Unibersikulo 7
- **THEN** the breadcrumb reads Home / Events / Unibersikulo 7 / Damsa vs Towpher, and "Unibersikulo 7" opens the event page

### Requirement: Transcript
The page SHALL show the lyrics grouped by round and speaker, each line with its MM:SS time and its own link anchor. Clicking a line SHALL jump the video to it; opening the page with a line anchor SHALL jump there once the video is ready. Only rounds and the battle's emcees SHALL be headings. A named speaker who is not in the battle SHALL be labelled with their name, and speakers nobody has identified SHALL share the label "Host / others", with consecutive ones under one label; neither label is a heading. When a transcript carries only placeholder speakers, the ones with the most lines SHALL be taken as the emcees, whatever their number. Without lyrics the panel SHALL say "No transcript yet".

#### Scenario: Clicking a line
- **WHEN** a visitor clicks a transcript line
- **THEN** the video jumps to that line's time

#### Scenario: Shared line link
- **WHEN** a visitor opens a link ending in a line anchor
- **THEN** the video jumps to that line once ready

#### Scenario: Unidentified speakers
- **WHEN** a transcript has lines by three unidentified speakers in a row
- **THEN** they appear under one "Host / others" label, and no heading on the page reads "MC" and a number

#### Scenario: Emcee behind a low placeholder number
- **WHEN** a one-on-one transcript has 190 lines by one placeholder speaker, 186 by "SPEAKER 04" and at most 21 by any other
- **THEN** the first two are shown as the two emcees and the rest as "Host / others"

#### Scenario: Named host
- **WHEN** the host Anygma speaks between two verses
- **THEN** those lines are labelled "Anygma", and the label is not a heading
