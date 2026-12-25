## MODIFIED Requirements

### Requirement: About page
`/about` SHALL be a page of its own inside the site's header and footer, with its own title and description. It SHALL say what the archive is, that it is also known as Battle Rap Philippines and BattleRapPH, who maintains it, how transcripts are made (some begin as an automatic draft from the audio), corrected and annotated, and how the site relates to the leagues whose videos it embeds. It SHALL NOT present the site as official or as speaking for a league.

#### Scenario: Opening the page
- **WHEN** someone opens `https://battlerapph.com/about`
- **THEN** the page is shown with status 200 and its text is in the server's response

#### Scenario: How transcripts are corrected
- **WHEN** a visitor reads the About page
- **THEN** it says that anyone signed in can suggest a correction to a line and that an admin reviews it before it goes live
