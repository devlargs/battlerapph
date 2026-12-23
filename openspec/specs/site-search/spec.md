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
The dialog SHALL search the trimmed query after 300 ms without typing and return up to 4 emcees, 4 battles, 3 events and 8 verse lines, shown in groups with counts. A blank query SHALL return nothing.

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
Verse results SHALL be the best-ranked lines from a bounded set of candidates, not from every matching line. Lines whose words equal the query words come first, then lines with words that start with each query word, then (for queries of 3 or more characters) lines that contain the query as a substring. Queries shorter than 2 characters SHALL return no verse lines, enforced on the server. The search box SHALL NOT show a total count of matching verse lines.

#### Scenario: Exact word preferred
- **WHEN** a visitor searches `tugma` and some lines contain the word `tugma` while others contain only `tugmaan`
- **THEN** lines containing `tugma` are among the candidates even when many lines start with `tugma`

#### Scenario: Substring needs three characters
- **WHEN** a visitor searches `ul`
- **THEN** verse results only include lines with a word starting with `ul`, not lines that merely contain `ul` inside a word

#### Scenario: One character returns no verses
- **WHEN** a visitor searches `u`
- **THEN** the verse group is empty while other groups can still match

### Requirement: No unbounded public line search
Anonymous and signed-in visitors SHALL NOT be able to call a line search that scans or counts every matching lyric line; the site's verse search goes only through the bounded search box function and per-battle reads.

#### Scenario: Calling the full line search with the public key
- **WHEN** a client calls `web_search_lines` with the anon key
- **THEN** the call is refused with a permission error
