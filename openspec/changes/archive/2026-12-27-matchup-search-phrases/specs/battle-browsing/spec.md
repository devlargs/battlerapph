## MODIFIED Requirements

### Requirement: Matching and ranking
Battles SHALL match on battle name, slug, YouTube id, hashtag, participant alias, or close spellings of name or alias, and better matches SHALL rank before weaker ones. A battle whose participants are all named in the query SHALL rank before every other battle, whatever the order of the names and whatever other words the query has; among those, the one with more of the query in its participants' aliases SHALL come first. After them SHALL come battles whose name and aliases hold every word typed, then battles close in spelling to every side of a "vs" in the query. Words that only describe what is wanted ("lyrics", "verses", "transcript", "FlipTop", "rap battle") SHALL NOT keep a battle from matching, unless nothing else was typed. A battle SHALL NOT match only because its lyrics or speaker names contain the query. Within a rank, `highest_viewed` orders by YouTube views and `recent` by the battle's event date, newest first, with battles whose event has no date listed after dated ones and battles on the same date ordered by YouTube views. Editing a battle SHALL NOT change its place in the `recent` order.

#### Scenario: Searching by emcee
- **WHEN** a visitor searches for an emcee's alias
- **THEN** battles featuring that emcee are listed

#### Scenario: Emcees in the other order
- **WHEN** a visitor searches "Tipsy D vs Loonie" and the battle is named "Loonie vs Tipsy D"
- **THEN** that battle is listed first

#### Scenario: Asking for the verses
- **WHEN** a visitor searches "Loonie vs Tipsy D verses" or "fliptop loonie vs tipsy d lyrics"
- **THEN** "Loonie vs Tipsy D" is listed first

#### Scenario: Two-on-two
- **WHEN** a visitor searches "Tipsy D Third D vs Loonie Abra lyrics"
- **THEN** "Loonie/Abra vs Tipsy D/Third D" is listed before "Loonie vs Tipsy D"

#### Scenario: Misspelled emcee
- **WHEN** a visitor searches "Tipsee D vs Loonie"
- **THEN** "Loonie vs Tipsy D" is listed before Loonie's battles against others

#### Scenario: Emcee's lyrics
- **WHEN** a visitor searches "loonie lyrics"
- **THEN** Loonie's battles are listed

#### Scenario: Alias mentioned only in lyrics
- **WHEN** a visitor searches `skarm` and a battle without sKarm has a line mentioning sKarm
- **THEN** that battle is not listed

#### Scenario: Most recent follows the event date
- **WHEN** a visitor sorts by "Most recent" and a battle from an older event was edited after a battle from a newer event
- **THEN** the battle from the newer event is listed first
