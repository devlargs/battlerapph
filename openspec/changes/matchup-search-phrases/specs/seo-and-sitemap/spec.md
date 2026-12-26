## MODIFIED Requirements

### Requirement: Battle description match-up
A battle's description SHALL add the emcees' match-up ("A vs B") after the battle name only when the battle name does not already name every one of its emcees, compared by whole words without regard to order, letter case or any other words in the name.

#### Scenario: Name lists emcees in another order
- **WHEN** the battle "Plazma vs Hallucinate" has emcees Hallucinate and Plazma
- **THEN** its description reads "…for Plazma vs Hallucinate at …" with no match-up in brackets

#### Scenario: Name has more than the emcees
- **WHEN** the battle "Loonie vs Zaito pt. 1" has emcees Loonie and Zaito
- **THEN** its description has no match-up in brackets

#### Scenario: Name differs from the emcees
- **WHEN** the battle "Title Match" has emcees Plazma and Hallucinate
- **THEN** its description includes "(Plazma vs Hallucinate)"

### Requirement: Battle search snippet
A battle page's title SHALL be "<battle name> Lyrics & Verses | <league> <event> (<year>)" in at most 65 characters, without repeating a league the event name already has. When that is too long "& Verses" SHALL be left out first; when it is still too long the league SHALL be left out; when it is still too long the league SHALL take the event's place, and after that only the year SHALL follow the battle name. A battle with no event SHALL be titled "<battle name> | <league> Lyrics & Transcript", without the league when there is none. The description of a battle with a transcript SHALL start with "Full lyrics, verses and transcript for <battle name>". The description SHALL say who won when the result is recorded, with the judges' vote count ("won 3-2") when judges' votes are recorded.

#### Scenario: Judged battle
- **WHEN** Damsa beat Towpher with 3 of 5 judges' votes
- **THEN** the description includes "Damsa won 3-2"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** the description names no winner

#### Scenario: Title leads with the search
- **WHEN** Damsa vs Towpher was held at FlipTop's Unibersikulo 7 in 2019
- **THEN** the title is "Damsa vs Towpher Lyrics & Verses | FlipTop Unibersikulo 7 (2019)"

#### Scenario: No room for verses
- **WHEN** the title fits in 65 characters only without "& Verses"
- **THEN** the title is "<battle name> Lyrics | <league> <event> (<year>)"

#### Scenario: Long title
- **WHEN** the league, event and year do not fit in 65 characters
- **THEN** the league is left out and the title still ends with the year
