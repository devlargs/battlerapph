# site-search Specification

## Purpose
Defines the site-wide quick search that finds emcees, battles, events and verse lines from one box.

## Requirements

### Requirement: Opening and closing search
Visitors SHALL be able to open the search dialog from the header search button or with Cmd/Ctrl+K, and close it with Esc or a backdrop click, which also clears the query.

#### Scenario: Keyboard shortcut
- **WHEN** a visitor presses Ctrl+K
- **THEN** the search dialog opens

### Requirement: Search as you type
The dialog SHALL search the trimmed query after 300 ms without typing and return up to 4 emcees, 4 battles and 3 events, shown in groups with counts, and the first page of 20 matching verse lines. A blank query SHALL return nothing.

#### Scenario: Matching query
- **WHEN** a visitor types an emcee's alias
- **THEN** that emcee appears under Emcees

#### Scenario: No matches
- **WHEN** the query matches nothing
- **THEN** the dialog shows "No matches for" followed by the query

### Requirement: Verse results open at the line's time
Choosing a verse result SHALL open the battle's watch mode at that line's timestamp (`/battles/<slug or id>/watch?t=<seconds>`), not the battle page.

#### Scenario: Opening a verse hit
- **WHEN** a visitor chooses a verse line result
- **THEN** the battle's watch mode opens with the video starting at that line's time and that line shown in the lyrics

#### Scenario: Battle without a slug
- **WHEN** a visitor chooses a verse line result whose battle has no slug
- **THEN** watch mode opens at `/battles/<battle id>/watch?t=<seconds>`

### Requirement: Tolerant matching
Name searches SHALL match substrings case-insensitively and close misspellings; verse searches SHALL match lines containing words that start with each query word. Characters such as `%` and `_` SHALL be matched literally in battle searches.

#### Scenario: Small typo
- **WHEN** a visitor searches an emcee alias with one letter wrong
- **THEN** that emcee is still found

### Requirement: Search box responds within the visitor timeout
The search box SHALL answer every non-blank query, of any length, without hitting the database timeout for anonymous visitors, and each call SHALL do a bounded amount of work. On the production dataset, a query SHALL return in under 1 second on the database, even when the query matches tens of thousands of verse lines.

#### Scenario: One-letter query
- **WHEN** a visitor types `a`
- **THEN** the dialog shows grouped emcee, battle and event results instead of an error

#### Scenario: Common two-letter query
- **WHEN** a visitor types `lo`, which appears in tens of thousands of lines
- **THEN** results come back within the timeout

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

### Requirement: No unbounded public line search
Anonymous and signed-in visitors SHALL NOT be able to call a line search that scans or counts every matching lyric line; the site's verse search goes only through the bounded search box function and per-battle reads.

#### Scenario: Calling the full line search with the public key
- **WHEN** a client calls `web_search_lines` with the anon key
- **THEN** the call is refused with a permission error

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

### Requirement: Describing words do not hide results
Words that only describe what is wanted ("lyrics", "verses", "transcript", "FlipTop", "rap battle") SHALL NOT keep the search box from finding the emcees, battles and events named beside them. A query made only of such words SHALL be searched as typed. Verse lines SHALL still be matched on every word typed.

#### Scenario: Emcee with a describing word
- **WHEN** a visitor types "loonie lyrics"
- **THEN** Loonie is listed under Emcees and Loonie's battles under Battles

#### Scenario: Only a describing word
- **WHEN** a visitor types "fliptop"
- **THEN** results whose names contain "FlipTop" are listed
