## MODIFIED Requirements

### Requirement: Emcee profile
`/emcees/<id or slug>` SHALL show the emcee's picture, alias, full name, hometown, bio, social links, accolades, record (W–L), win rate, number of battles, total and average views, and the leagues they battled in with counts, each linking to its league page. The social links SHALL include each of Facebook, Instagram, Twitter, YouTube and Spotify that the archive holds for the emcee, each opening in a new tab; a network the archive does not hold SHALL be left out. An unknown emcee SHALL show a not-found page.

#### Scenario: Profile stats
- **WHEN** a visitor opens an emcee with 3 wins and 1 loss
- **THEN** the profile shows a 3–1 record and a 75% win rate

#### Scenario: Every held social link shown
- **WHEN** a visitor opens an emcee with a Facebook page and a Spotify artist page recorded
- **THEN** the profile shows a Facebook link and a Spotify link

#### Scenario: Missing networks left out
- **WHEN** an emcee has only a YouTube channel recorded
- **THEN** the profile shows only the YouTube link
