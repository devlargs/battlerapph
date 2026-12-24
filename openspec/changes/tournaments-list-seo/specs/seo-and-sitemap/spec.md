## ADDED Requirements

### Requirement: Tournaments list shared picture
The tournaments page's shared picture SHALL be the picture of the first listed tournament whose picture is at least 600 by 315 pixels, with its width and height, and the site image when there is none.

#### Scenario: Newest picture is too small
- **WHEN** Isabuhay 2026's picture is 272 by 151 pixels and Isabuhay 2025's is 900 by 444
- **THEN** the shared picture is Isabuhay 2025's, with width 900 and height 444

## MODIFIED Requirements

### Requirement: Tournaments list structured data
The tournaments page SHALL carry breadcrumbs and a list of the tournament pages it shows, each with its name and address.

#### Scenario: Tournaments list
- **WHEN** a search engine reads `/tournaments` showing 21 tournaments
- **THEN** it finds breadcrumbs and a list of 21 tournament names and addresses

### Requirement: Tournament search snippets
The tournaments page's title and description SHALL name the tournament series it holds (a tournament's name without its year), with their league when they all share one; a title that would pass 65 characters SHALL name the league only, or "Battle Rap" when they do not share one. The description SHALL say how many tournaments the archive holds and the years they cover, and name the newest tournament that has a champion and that champion. A tournament page's description SHALL name the champion whenever one is recorded.

#### Scenario: Only Isabuhay
- **WHEN** every tournament is one of FlipTop's Isabuhay tournaments
- **THEN** the title is "Tournaments | FlipTop Isabuhay Brackets & Champions"

#### Scenario: Another league's tournament is added
- **WHEN** the archive also holds another league's "Bagsakan 2027"
- **THEN** the title names Isabuhay and Bagsakan and no league

#### Scenario: Completed bracket
- **WHEN** a search engine reads a completed Isabuhay 2025 bracket won by Sayadd
- **THEN** its description says Sayadd won it

#### Scenario: Champion recorded, not marked complete
- **WHEN** a tournament has a champion but is not marked complete
- **THEN** its page's description names the champion
