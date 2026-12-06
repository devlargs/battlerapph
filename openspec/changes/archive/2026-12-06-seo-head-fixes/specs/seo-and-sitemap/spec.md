## MODIFIED Requirements

### Requirement: Page metadata
Every page SHALL have a title, a description of at most 300 characters, social preview tags with an image (a default image when the page has none) and a canonical address on the configured site URL (default `https://battlerapph.com`). When the preview image is the default image, the page SHALL also state its width (1200) and height (630).

#### Scenario: Page without its own image
- **WHEN** a page has no picture of its own
- **THEN** its preview image is the site's default image, with width 1200 and height 630

## ADDED Requirements

### Requirement: Watch page canonical
The watch page of a battle SHALL name the battle's page (`/battles/<slug>`) as its canonical address and SHALL be marked not to be indexed.

#### Scenario: Watch page head
- **WHEN** a search engine reads `/battles/plazma-vs-hallucinate/watch`
- **THEN** its canonical address is `/battles/plazma-vs-hallucinate` and it is marked `noindex`

### Requirement: Not-found page metadata
A page that answers "not found" SHALL have the title "Not found | Battle Rap PH" and SHALL be marked not to be indexed.

#### Scenario: Missing battle
- **WHEN** a visitor opens `/battles/does-not-exist`
- **THEN** the page answers 404, its title is "Not found | Battle Rap PH" and it is marked `noindex`

### Requirement: Battle description match-up
A battle's description SHALL add the emcees' match-up ("A vs B") after the battle name only when the battle name does not already name the same emcees, compared without regard to order or letter case.

#### Scenario: Name lists emcees in another order
- **WHEN** the battle "Plazma vs Hallucinate" has emcees Hallucinate and Plazma
- **THEN** its description reads "…for Plazma vs Hallucinate at …" with no match-up in brackets

#### Scenario: Name differs from the emcees
- **WHEN** the battle "Title Match" has emcees Plazma and Hallucinate
- **THEN** its description includes "(Plazma vs Hallucinate)"

### Requirement: Transcript language
The transcript text on the battle page and the watch page SHALL be marked as Filipino (`lang="fil"`), while the rest of the page stays English.

#### Scenario: Battle page transcript
- **WHEN** a search engine reads a battle page with a transcript
- **THEN** the transcript's container carries `lang="fil"`
