## ADDED Requirements

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH | FlipTop Lyrics, Transcripts & Archive", and its description SHALL contain "Battle Rap PH", "Battle Rap Philippines" and "FlipTop". A page that sets no title or description of its own SHALL fall back to the same title and description.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH | FlipTop Lyrics, Transcripts & Archive" and the description contains "Battle Rap PH", "Battle Rap Philippines" and "FlipTop"

## MODIFIED Requirements

### Requirement: Organisation logo
The home page SHALL describe the organisation and the website in one structured data graph, each with a fixed identifier (`<site address>/#organization` and `<site address>/#website`), a description and the alternate names "Battle Rap Philippines" and "BattleRapPH". The organisation SHALL include the site logo and the Philippines as the area served. The website SHALL state its languages (English and Filipino), name the organisation as its publisher and carry the site search. A battle page's video SHALL name the same organisation, by its identifier, as publisher. Social profiles SHALL be listed only when they are the site's own.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines" and "BattleRapPH" as alternate names and carry a description

#### Scenario: Battle video publisher
- **WHEN** a search engine reads a battle page's video description
- **THEN** its publisher has the identifier `https://battlerapph.com/#organization`
