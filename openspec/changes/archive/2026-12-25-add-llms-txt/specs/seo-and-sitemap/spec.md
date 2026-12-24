# Spec Delta

## ADDED Requirements

### Requirement: Guide for AI assistants
`/llms.txt` SHALL answer with a plain-text Markdown file in the llms.txt format: the site name as its only first-level heading, a summary as a quote, guidance without second-level headings, then second-level sections made of links. Every link SHALL be a full address on the configured site URL.

#### Scenario: Reading the guide
- **WHEN** an AI assistant requests `/llms.txt`
- **THEN** it gets status 200, a plain-text content type and a file that starts with `# Battle Rap PH`

#### Scenario: Copy of the site on another address
- **WHEN** the site is built with another site URL
- **THEN** every link in the file uses that address

### Requirement: Guide advice
The guide SHALL say what the archive holds, that it is independent and not official, the address pattern of each kind of page, which pages need a browser and what to read instead, that transcripts can contain mistakes and guessed speaker labels, how records are counted, how to cite a battle and a moment in it, and that lyrics belong to their creators.

#### Scenario: Avoiding pages that need a browser
- **WHEN** an assistant without a browser reads the guide
- **THEN** it learns that text search results and watch mode are not in the server's HTML, and that battle pages, year pages, letter pages and sitemaps are

#### Scenario: Citing a line
- **WHEN** an assistant wants to cite a moment 90 seconds into a battle
- **THEN** the guide tells it to link the battle's page with `?t=90`

### Requirement: Guide links from the archive
The guide SHALL link to the main list pages, the text pages and the sitemap, and to every league, tournament (with its champion when decided), battle year page, event year page and emcee letter page. It SHALL also link to the 25 most viewed battles and the 25 most viewed emcees, with each emcee's FlipTop 1v1 record, and state how many battles, emcees, events and venues the archive holds.

#### Scenario: New tournament
- **WHEN** a tournament is added and the cached copy expires
- **THEN** the guide links to its page

#### Scenario: Name with link characters
- **WHEN** a battle's name contains square brackets
- **THEN** its link in the guide still works

### Requirement: Guide caching and failures
The `/llms.txt` response SHALL be cacheable for one hour. When part of the archive cannot be read, the file SHALL leave that part out, still answer 200, and SHALL NOT be cached.

#### Scenario: Archive unreachable
- **WHEN** the archive cannot be read
- **THEN** the guide still answers 200 with its advice and main links, has no empty section, and is not cached
