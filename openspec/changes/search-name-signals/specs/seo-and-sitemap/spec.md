## MODIFIED Requirements

### Requirement: Brand search signals
The home page's title SHALL be "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive", and its description SHALL contain "Battle Rap PH", "Battle Rap Philippines" and "FlipTop". A page that sets no title or description of its own SHALL fall back to the same title and description.

#### Scenario: Home page head
- **WHEN** a search engine reads the home page
- **THEN** the title is "Battle Rap PH | Battle Rap Philippines & FlipTop Lyrics Archive" and the description contains "Battle Rap PH", "Battle Rap Philippines" and "FlipTop"

### Requirement: Emcee profile page data
An emcee page SHALL describe a profile page about the person, with the leagues they have battled in, each with the address of its league page, and the same description the profile shows. The person SHALL list the 5 latest events they battled at that have a date and a venue, each with its name, page address, date, organising league, and venue with the venue's address. Events without a venue SHALL be left out. When the emcee's real name is on record, the person SHALL carry the given name and family name that are known, and the full name among its alternate names, after the emcee's other aliases and without repeating the alias.

#### Scenario: Emcee profile page
- **WHEN** a search engine reads the page of an emcee who battled in FlipTop and Sunugan
- **THEN** it finds a profile page whose person is a member of FlipTop and Sunugan, each with its league page address

#### Scenario: Events performed at
- **WHEN** a search engine reads the page of an emcee who battled at 12 events with venues
- **THEN** the person lists the 5 latest, each with its date, venue and the venue's address

#### Scenario: Emcee without a bio
- **WHEN** a search engine reads the page of an emcee with no bio
- **THEN** the person's description is the one built from their battles

#### Scenario: Real name on record
- **WHEN** a search engine reads the page of Loonie, whose real name is Marlon Peroramas
- **THEN** the person has the given name "Marlon", the family name "Peroramas" and "Marlon Peroramas" among its alternate names

#### Scenario: No real name on record
- **WHEN** a search engine reads the page of an emcee with no real name on record
- **THEN** the person carries no given name or family name

### Requirement: Emcee search snippet
An emcee page's title SHALL be "<alias> | <league> Battles, Record & Lyrics", naming the league of most of the emcee's battles ("Battles, Record & Lyrics" alone when none has a league). Its description SHALL be the emcee's description followed by their record ("<W> wins, <L> losses"), or, when there is no description, the one the profile builds from their battles. When the emcee's real name is on record and the description does not already contain it, "Real name: <full name>." SHALL follow the description.

#### Scenario: FlipTop emcee
- **WHEN** a search engine reads the page of Damsa, whose battles are mostly FlipTop, with 12 wins and 5 losses
- **THEN** the title is "Damsa | FlipTop Battles, Record & Lyrics" and the description ends with the 12 wins and 5 losses

#### Scenario: Emcee without a description
- **WHEN** a search engine reads the page of an emcee with no description and 5 battles
- **THEN** the description gives their number of battles, league, years and latest battle

#### Scenario: Real name in the description
- **WHEN** a search engine reads the page of Loonie, whose real name is Marlon Peroramas and whose description does not mention it
- **THEN** the description contains "Real name: Marlon Peroramas."

#### Scenario: Description already names them
- **WHEN** an emcee's description already contains their real name
- **THEN** the real name is not added a second time
