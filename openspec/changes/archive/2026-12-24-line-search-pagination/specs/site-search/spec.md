## MODIFIED Requirements

### Requirement: Search as you type
The dialog SHALL search the trimmed query after 300 ms without typing and return up to 4 emcees, 4 battles and 3 events, shown in groups with counts, and the first page of 20 matching verse lines. A blank query SHALL return nothing.

#### Scenario: Matching query
- **WHEN** a visitor types an emcee's alias
- **THEN** that emcee appears under Emcees

#### Scenario: No matches
- **WHEN** the query matches nothing
- **THEN** the dialog shows "No matches for" followed by the query

### Requirement: Verse results come from a bounded candidate set
The verse lines returned by the combined quick search call (used by clients other than the website's search box) SHALL be the best-ranked lines from a bounded set of candidates, not from every matching line. Lines whose words equal the query words come first, then lines with words that start with each query word, then (for queries of 3 or more characters) lines that contain the query as a substring. Queries shorter than 2 characters SHALL return no verse lines, enforced on the server.

#### Scenario: Exact word preferred
- **WHEN** a client searches `tugma` and some lines contain the word `tugma` while others contain only `tugmaan`
- **THEN** lines containing `tugma` are among the candidates even when many lines start with `tugma`

#### Scenario: Substring needs three characters
- **WHEN** a client searches `ul`
- **THEN** quick verse results only include lines with a word starting with `ul`, not lines that merely contain `ul` inside a word

#### Scenario: One character returns no verses
- **WHEN** a visitor searches `u`
- **THEN** the verse group is empty while other groups can still match

## ADDED Requirements

### Requirement: Every matching verse line is reachable
The search box's Lines group SHALL list every lyric line in which each query word starts a word of the line's text, 20 lines per page, with a "Show more lines" control that appends the next page until none are left. Lines SHALL be ordered by their battle's YouTube views (most viewed first), then by their order in the battle. Queries shorter than 2 characters SHALL return no lines. Each page SHALL do a bounded amount of work on the server and return in under 1 second on the production dataset.

#### Scenario: Common word
- **WHEN** a visitor searches `tangina`, which is spat in thousands of lines
- **THEN** the Lines group shows the first 20 lines and "Show more lines" loads 20 more each time, without repeating a line, until every matching line has been shown

#### Scenario: Last page
- **WHEN** the visitor has loaded every matching line
- **THEN** the "Show more lines" control is no longer shown

### Requirement: Verse match totals
For a one-word query, the Lines group header SHALL show about how many lines match and in how many battles. For a query of several words it SHALL show the number of battles whose lyrics contain every query word. Totals SHALL be read from precomputed counts, never by counting every matching line.

#### Scenario: One-word total
- **WHEN** a visitor searches `tangina`
- **THEN** the Lines header shows a line total in the thousands and the number of battles

### Requirement: Verse results show the battle, not the speaker label
A verse result SHALL show the battle it was spat in, its timestamp and the line text with the query highlighted. It SHALL NOT show the transcript speaker label (such as "Speaker 03"), and line matching SHALL use the line text only, not the speaker label.

#### Scenario: Speaker label hidden
- **WHEN** a verse result comes from a line whose speaker is `SPEAKER_03`
- **THEN** the result shows the battle name and timestamp and no "Speaker 03"
