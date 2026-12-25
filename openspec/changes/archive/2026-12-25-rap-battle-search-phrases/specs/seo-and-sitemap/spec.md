## MODIFIED Requirements

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive", and its description SHALL contain "Battle Rap PH", "Battle Rap Philippines", "rap battle" and "FlipTop". A page that sets no title or description of its own SHALL fall back to the same title and description.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive" and the description contains "Battle Rap PH", "Battle Rap Philippines", "rap battle" and "FlipTop"

### Requirement: Organisation logo
The home page SHALL describe the organisation and the website in one structured data graph, each with a fixed identifier (`<site address>/#organization` and `<site address>/#website`), a description and the alternate names "Battle Rap Philippines", "BattleRapPH" and the site's domain. The organisation SHALL include the site logo and the Philippines as the area served, name `/about` as the page about it and `/contact` as its contact point. The website SHALL state its languages (English and Filipino), name the organisation as its publisher and carry the site search. A battle page's video SHALL NOT name this organisation as its publisher. Social profiles SHALL be listed only when they are the site's own; the site's Ko-fi page SHALL be listed.

#### Scenario: Home page
- **WHEN** a search engine reads the home page
- **THEN** the organisation carries a logo address on the site

#### Scenario: Alternate names
- **WHEN** a search engine reads the home page's organisation and website descriptions
- **THEN** both list "Battle Rap Philippines", "BattleRapPH" and "battlerapph.com" as alternate names and carry a description

#### Scenario: Battle video publisher
- **WHEN** a search engine reads a battle page's video description
- **THEN** its publisher is the league that published the video, not `https://battlerapph.com/#organization`

#### Scenario: Page about the organisation
- **WHEN** a search engine reads the home page
- **THEN** the organisation points at `<site address>/about`, and that page describes the same organisation identifier

### Requirement: Battles list description
The description of `/battles` SHALL call them Philippine rap battles and give the number of battles in the archive and, from page 2, the page number and the last page. When the number is not known the description SHALL leave it out.

#### Scenario: Later page
- **WHEN** a search engine opens `/battles?page=3` and there are 1,366 battles
- **THEN** the description contains "1,366 Philippine rap battles" and "Page 3 of 57"
