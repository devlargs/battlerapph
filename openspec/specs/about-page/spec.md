# about-page Specification

## Purpose

Defines the public About page, which tells visitors and search engines what the archive is, where its content comes from and how to have it corrected or removed.

## Requirements

### Requirement: About page
`/about` SHALL be a page of its own inside the site's header and footer, with its own title and description. It SHALL say what the archive is, that it is also known as Battle Rap Philippines and BattleRapPH, who maintains it, how transcripts are made (some begin as an automatic draft from the audio), corrected and annotated, and how the site relates to the leagues whose videos it embeds. It SHALL NOT present the site as official or as speaking for a league.

#### Scenario: Opening the page
- **WHEN** someone opens `https://battlerapph.com/about`
- **THEN** the page is shown with status 200 and its text is in the server's response

#### Scenario: How transcripts are corrected
- **WHEN** a visitor reads the About page
- **THEN** it says that anyone signed in can suggest a correction to a line and that an admin reviews it before it goes live

### Requirement: Takedown and contact links
The About page SHALL say how to ask for a takedown, linking to the terms, and how to get in touch, linking to `/contact`.

#### Scenario: Asking for a takedown
- **WHEN** a rights holder reads the About page
- **THEN** they find a link to `/terms` and a link to `/contact`

### Requirement: About page caching
The `/about` response SHALL be cacheable for one day.

#### Scenario: Cache header
- **WHEN** `/about` is requested
- **THEN** the response carries a `cache-control` header with a lifetime of 86,400 seconds
