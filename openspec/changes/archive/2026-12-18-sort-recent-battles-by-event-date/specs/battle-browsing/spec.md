## MODIFIED Requirements

### Requirement: Matching and ranking
Battles SHALL match on battle name, slug, YouTube id, hashtag, participant alias, close spellings of name or alias, or verse text, and better matches SHALL rank before weaker ones. Within a rank, `highest_viewed` orders by YouTube views and `recent` by the battle's event date, newest first, with battles whose event has no date listed after dated ones and battles on the same date ordered by YouTube views. Editing a battle SHALL NOT change its place in the `recent` order.

#### Scenario: Searching by emcee
- **WHEN** a visitor searches for an emcee's alias
- **THEN** battles featuring that emcee are listed before battles that only mention the alias in their lyrics

#### Scenario: Most recent follows the event date
- **WHEN** a visitor sorts by "Most recent" and a battle from an older event was edited after a battle from a newer event
- **THEN** the battle from the newer event is listed first
