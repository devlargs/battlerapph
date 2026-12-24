## MODIFIED Requirements

### Requirement: Matching and ranking
Battles SHALL match on battle name, slug, YouTube id, hashtag, participant alias, or close spellings of name or alias, and better matches SHALL rank before weaker ones. A battle SHALL NOT match only because its lyrics or speaker names contain the query. Within a rank, `highest_viewed` orders by YouTube views and `recent` by the battle's event date, newest first, with battles whose event has no date listed after dated ones and battles on the same date ordered by YouTube views. Editing a battle SHALL NOT change its place in the `recent` order.

#### Scenario: Searching by emcee
- **WHEN** a visitor searches for an emcee's alias
- **THEN** battles featuring that emcee are listed

#### Scenario: Alias mentioned only in lyrics
- **WHEN** a visitor searches `skarm` and a battle without sKarm has a line mentioning sKarm
- **THEN** that battle is not listed

#### Scenario: Most recent follows the event date
- **WHEN** a visitor sorts by "Most recent" and a battle from an older event was edited after a battle from a newer event
- **THEN** the battle from the newer event is listed first

## REMOVED Requirements

### Requirement: Verse text matching
**Reason**: Lyric-only hits on the battles list confuse visitors searching for an emcee.
**Migration**: Search lines through site search (omnisearch verse results and the line search page), which still matches verse text.
