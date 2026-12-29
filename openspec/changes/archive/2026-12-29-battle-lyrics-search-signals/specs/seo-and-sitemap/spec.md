## ADDED Requirements

### Requirement: Battle lyrics named in structured data
Every battle page with a transcript SHALL carry structured data describing the page by the same name as its lyrics heading, "<A> vs <B> lyrics & verses" for a one-on-one and the battle's name followed by "lyrics & verses" otherwise, with its address, its description and its emcees. A battle without a transcript SHALL carry none.

#### Scenario: Battle with lyrics
- **WHEN** a search engine reads the page of Poison13 vs Keelan, which has a transcript
- **THEN** it finds a web page named "Poison13 vs Keelan lyrics & verses" about Poison13 and Keelan, and a heading with the same text

#### Scenario: Battle without lyrics
- **WHEN** a search engine reads the page of a battle that has no transcript
- **THEN** no structured data claims it has lyrics

## MODIFIED Requirements

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH | Battle Rap Philippines Lyrics, FlipTop & More", and its description SHALL contain "Battle Rap PH", "Battle Rap Philippines", "rap battle", "FlipTop" and "other leagues". A page that sets no title or description of its own SHALL fall back to the same title and description. Text that describes the site as a whole SHALL NOT present it as an archive of FlipTop only.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH | Battle Rap Philippines Lyrics, FlipTop & More" and the description contains "Battle Rap PH", "Battle Rap Philippines", "rap battle", "FlipTop" and "other leagues"
