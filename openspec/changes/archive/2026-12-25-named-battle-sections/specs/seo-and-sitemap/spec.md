## MODIFIED Requirements

### Requirement: Structured data
Battle pages SHALL describe the video with up to 10 clips and with the address that opens it at any second (`/battles/<slug>?t=<seconds>`); emcee pages a person, event pages an event and venue pages a place, each with breadcrumbs; the home page the organisation and a site search pointing at `/battles?q=`. A transcript with two or more numbered rounds SHALL give one clip per round, named "Round N: <battle name>", and none for Intro, Judging or Results; any other transcript SHALL give one clip per emcee verse, named "Verse N: <battle name>". Clips SHALL be in time order with different start times, and SHALL be left out when there would be only one. A battle page's breadcrumbs SHALL run Home, Events, the event, the battle, or Home, Battles, the battle when it has no event.

#### Scenario: Battle structured data
- **WHEN** a search engine reads a battle page with lyrics in three rounds
- **THEN** it finds a video description with three clips, the first named "Round 1: " and the battle name

#### Scenario: Transcript without rounds
- **WHEN** a search engine reads the page of a battle whose transcript has no round numbers and six emcee verses
- **THEN** it finds six clips named "Verse 1: …" to "Verse 6: …", each starting at that verse's first line

#### Scenario: Short interjection
- **WHEN** an emcee says two lines during the other emcee's verse
- **THEN** no clip starts at the interjection

#### Scenario: Any second of the video
- **WHEN** a search engine reads a battle page with a video
- **THEN** the video carries a seek action pointing at the battle's address with `?t=`

#### Scenario: Battle breadcrumbs
- **WHEN** a search engine reads the page of Damsa vs Towpher, held at Unibersikulo 7
- **THEN** its breadcrumbs are Home, Events, Unibersikulo 7, Damsa vs Towpher

#### Scenario: Transcript with named sections
- **WHEN** a search engine reads a battle page whose transcript has an introduction, three rounds and judging
- **THEN** it finds three clips, "Round 1" to "Round 3"
