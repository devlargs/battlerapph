## ADDED Requirements

### Requirement: Tournament page title
A tournament page's title SHALL name the league (unless the tournament's name already does) and the tournament, followed by "Bracket, Results & Champion" when it has a champion, "Bracket & Results" when only some matches are decided, and "Bracket" otherwise. A title that would pass 70 characters SHALL use a shorter ending, then drop the league.

#### Scenario: Decided tournament
- **WHEN** a search engine reads `/tournaments/isabuhay-2013`
- **THEN** the title is "FlipTop Isabuhay 2013: Bracket, Results & Champion"

#### Scenario: Empty bracket
- **WHEN** no match of Isabuhay 2026 has a winner
- **THEN** the title is "FlipTop Isabuhay 2026: Bracket"

### Requirement: Tournament structured data
A tournament page with dates SHALL describe the tournament as an event with its name, address, description, start and end date, the league as organiser, the venues its battles were held at, and every entrant as a performer with the address of their emcee page. A page with bound battles SHALL also list them in bracket order, each with its name and address. An undated tournament SHALL NOT be described as an event.

#### Scenario: Dated tournament
- **WHEN** a search engine reads `/tournaments/isabuhay-2013`
- **THEN** it finds an event from 8 February 2013 to 21 December 2013, organised by FlipTop, with 16 performers and its venues with their addresses

#### Scenario: Battles
- **WHEN** a search engine reads that page
- **THEN** it finds a list of its 15 battles, opening round first and the final last

#### Scenario: Undated tournament
- **WHEN** Isabuhay 2026 has no bound battles
- **THEN** its page carries breadcrumbs only
