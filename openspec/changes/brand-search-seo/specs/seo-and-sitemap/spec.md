## ADDED Requirements

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH | Battle Rap Philippines Archive & Lyrics", and its description SHALL contain both "Battle Rap PH" and "Battle Rap Philippines". A page that sets no title or description of its own SHALL fall back to the same title and description.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH | Battle Rap Philippines Archive & Lyrics" and the description contains "Battle Rap PH" and "Battle Rap Philippines"

## MODIFIED Requirements

### Requirement: Organisation logo
The home page's organisation description SHALL include the site logo, a description of the site, the alternate names "Battle Rap Philippines" and "BattleRapPH", and the Philippines as the area served. The home page's website description SHALL carry the same alternate names, a description and the language `en-PH`, alongside its site search.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines" and "BattleRapPH" as alternate names and carry a description
