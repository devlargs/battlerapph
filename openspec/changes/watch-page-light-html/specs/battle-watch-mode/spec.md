# Spec Delta

## ADDED Requirements

### Requirement: Light server page
The HTML the server sends for a watch page SHALL hold the battle's title, its league and event, the video area and plain links to the battle page, and SHALL NOT hold the transcript, drawn or as embedded data. It SHALL stay under 50 KB uncompressed. The lyrics SHALL load in the browser.

#### Scenario: No transcript in the HTML
- **WHEN** the uncompressed HTML of `/battles/damsa-vs-towpher/watch` is fetched
- **THEN** it is under 50 KB and contains none of the battle's lines

#### Scenario: Scripts blocked
- **WHEN** a visitor with scripts blocked opens `/battles/damsa-vs-towpher/watch`
- **THEN** the page shows the battle's title and a "Read the full transcript" link to `/battles/damsa-vs-towpher`

#### Scenario: Lyrics loading
- **WHEN** a visitor opens a watch address directly and the lyrics have not arrived yet
- **THEN** the title, video area and links are shown with a loading message, and the player and lyrics replace them once loaded

#### Scenario: Lyrics fail to load
- **WHEN** the browser cannot load the lyrics
- **THEN** an error message is shown with a "Back to battle" link

### Requirement: Watch page main landmark
The watch page's content SHALL sit in a single `<main>` landmark.

#### Scenario: Screen reader landmarks
- **WHEN** a screen reader user lists the landmarks of a watch page
- **THEN** there is one main landmark and it holds the player and lyrics

## MODIFIED Requirements

### Requirement: Line actions on the line in reach
In synced and plain view, the "Annotate" and "Suggest correction" actions SHALL be shown on one line at a time: the line holding keyboard focus, else the line under the pointer, else the line whose annotations or correction form is open, else (synced view) the line now playing. Activating a line SHALL still seek the video. The page SHALL NOT repeat these actions or their icons on every line.

#### Scenario: Hovering a line
- **WHEN** a visitor points at a line in watch mode
- **THEN** "Annotate" and "Suggest correction" show on that line

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a line in watch mode and keeps tabbing
- **THEN** focus reaches that line's "Annotate" and "Suggest correction" before the next line

#### Scenario: Watch page weight
- **WHEN** the watch page of a 394-line battle has loaded its lyrics
- **THEN** it holds no more than a few icon graphics for line actions, whatever the number of lines
