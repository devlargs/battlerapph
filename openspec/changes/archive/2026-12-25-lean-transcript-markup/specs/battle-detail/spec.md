## ADDED Requirements

### Requirement: Transcript page weight
The battle page's server-rendered HTML SHALL NOT repeat per-line controls or icons: each transcript line SHALL carry only its time link, its text and its anchor, with any "Pending review" mark. The line text, the `line-…` anchors, the Filipino language marking and the round and speaker headings SHALL stay in the HTML.

#### Scenario: A 394-line battle
- **WHEN** the uncompressed HTML of a battle page with 394 transcript lines is fetched
- **THEN** it is under 300 KB and contains every line's text and `line-…` anchor

#### Scenario: An 818-line battle
- **WHEN** the uncompressed HTML of a battle page with 818 transcript lines is fetched
- **THEN** it is under 600 KB

#### Scenario: Shared line link still highlights
- **WHEN** a visitor opens a battle page link ending in `#line-…`
- **THEN** that line is highlighted
