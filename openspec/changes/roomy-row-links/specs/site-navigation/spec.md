## ADDED Requirements

### Requirement: Links in list rows are easy to tap
In lists where a row opens one page and also holds smaller links to others (league, event, emcee, venue), each smaller link SHALL have a hit area at least 24 CSS pixels tall. Hit areas of neighbouring links SHALL NOT overlap, also when the links wrap onto more than one line.

#### Scenario: Emcee battle history on a phone
- **WHEN** a visitor on a phone taps just above or below an event's name in a row of an emcee's battle history
- **THEN** that event's page opens, not the battle's

#### Scenario: Rest of the row
- **WHEN** a visitor taps a part of the row away from its smaller links
- **THEN** the row's main page opens

#### Scenario: Automated check
- **WHEN** Lighthouse checks touch targets on the home page, an emcee page and a league page
- **THEN** the check passes

### Requirement: Spoken names match visible text
A link or button that shows text SHALL have an accessible name that contains that text. A keyboard shortcut shown inside a button SHALL NOT be read out as part of its name.

#### Scenario: Voice control on a battle page
- **WHEN** a voice control user on a battle page says "click All battles"
- **THEN** the "All battles" links are matched, each one's name also saying which emcee it is for

#### Scenario: Header search button
- **WHEN** a screen reader reads the header search button on a wide screen
- **THEN** it says "Search the archive" without the shortcut
