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
Choosing a verse result SHALL open the battle page at that line's timestamp.

#### Scenario: Opening a verse hit
- **WHEN** a visitor chooses a verse line result
- **THEN** the battle page opens with the video starting at that line's time

### Requirement: Tolerant matching
Name searches SHALL match substrings case-insensitively and close misspellings; verse searches SHALL match lines containing words that start with each query word. Characters such as `%` and `_` SHALL be matched literally in battle searches.

#### Scenario: Small typo
- **WHEN** a visitor searches an emcee alias with one letter wrong
- **THEN** that emcee is still found
