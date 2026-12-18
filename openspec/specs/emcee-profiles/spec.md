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

### Requirement: Battle history opponents
Each row in the emcee's battle history SHALL name the emcee's opponents as "vs" followed by their aliases, joined with " & " for two and with commas and a final " & " for more. In a one-on-one battle the opponent is the other emcee. In a Royal Rumble the opponents are every other emcee. In a team battle with a recorded result, the opponents are the emcees on the other side of the result: everyone who did not win when the emcee won, and the winners when the emcee lost. A team battle with no recorded result SHALL show the battle's name with no "vs", because its sides are not known. The row's picture SHALL be the battle's YouTube thumbnail, or an empty placeholder when the battle has no YouTube video. The link to an opponent's profile SHALL show in the row's details only when there is exactly one opponent.

#### Scenario: Won dos por dos
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** Sinio's row reads "vs Pricetagg & Kris Delano" (in the battle's emcee order)

#### Scenario: Lost dos por dos
- **WHEN** Sinio and a partner lose a 2v2 to M Zhayt and Shernan
- **THEN** Sinio's row reads "vs M Zhayt & Shernan" and does not name his partner

#### Scenario: Team battle without a result
- **WHEN** a listed 2v2 has no recorded winner
- **THEN** the row shows the battle's name and no "vs"

#### Scenario: Row picture is the video thumbnail
- **WHEN** a listed battle with no recorded result has a YouTube video
- **THEN** the row's picture is that video's thumbnail, not an emcee's photo

#### Scenario: Battle without a video
- **WHEN** a listed battle with no recorded result has no YouTube video
- **THEN** the row shows an empty placeholder where the thumbnail would be

#### Scenario: One-on-one
- **WHEN** a listed battle has exactly two emcees
- **THEN** the row reads "vs" and the other emcee, and its details link to that emcee's profile whether or not the battle has a result

### Requirement: Battles uploaded in parts
The battle history SHALL list a battle uploaded in parts once, as its main battle, with views totalled across its parts. The profile's number of battles and total and average views SHALL count it once with those totalled views.

#### Scenario: Two-part battle
- **WHEN** the emcee's battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the history lists it once with 25,819,227 views and the profile counts it as one battle
