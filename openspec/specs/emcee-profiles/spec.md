# emcee-profiles Specification

## Purpose
Defines the public emcee directory and each emcee's profile with their record and battle history.

## Requirements

### Requirement: Emcee directory
`/emcees` SHALL list emcees 24 per page, read `q`, `page` and `sort` (`alias_asc` "A → Z" by default, or `alias_desc` "Z → A") from the URL, and filter by the filter box after 300 ms.

#### Scenario: Reverse order
- **WHEN** a visitor picks "Z → A"
- **THEN** emcees are listed by alias in reverse alphabetical order

### Requirement: Emcee matching
Emcee search SHALL rank aliases starting with the query first, then aliases or other aliases containing it, then full names containing it or aliases spelled closely, then descriptions containing it.

#### Scenario: Alias prefix wins
- **WHEN** a visitor searches "abr"
- **THEN** an emcee whose alias starts with "Abr" is listed before one whose description mentions "abr"

### Requirement: Directory cards
Each emcee card SHALL show picture, alias, short description with the query highlighted, and links to their Twitter/X, Instagram and YouTube when present. With no results the list SHALL say "No emcees match" the query.

#### Scenario: No match
- **WHEN** the filter matches no emcee
- **THEN** the empty message is shown

### Requirement: Emcee profile
`/emcees/<id or slug>` SHALL show the emcee's picture, alias, full name, hometown, bio, social links, accolades, record (W–L), win rate, number of battles, total and average views, and the leagues they battled in with counts. An unknown emcee SHALL show a not-found page.

#### Scenario: Profile stats
- **WHEN** a visitor opens an emcee with 3 wins and 1 loss
- **THEN** the profile shows a 3–1 record and a 75% win rate

### Requirement: Battle history
The profile SHALL list all the emcee's battles, including promo battles, filterable by league ("All leagues" default) and sortable by "Most recent" event date (default) or "Most viewed", showing how many of the total are listed. Each listed battle SHALL show the emcee's outcome: a win marker (success colour with the label "W") when the emcee is among the battle's recorded winners, a loss marker (destructive colour with the label "L") when the battle has recorded winners and the emcee is not one of them, and no marker when the battle has no winner recorded.

#### Scenario: League filter
- **WHEN** a visitor picks one league in the battle history
- **THEN** only battles from that league are listed with an "x of y" count

#### Scenario: Won battle
- **WHEN** the emcee is a recorded winner of a listed battle
- **THEN** that row shows the win marker in the success colour with the label "W"

#### Scenario: Lost battle
- **WHEN** a listed battle has a recorded winner who is not the emcee
- **THEN** that row shows the loss marker in the destructive colour with the label "L"

#### Scenario: No winner yet
- **WHEN** a listed battle has no recorded winner
- **THEN** that row shows no outcome marker
