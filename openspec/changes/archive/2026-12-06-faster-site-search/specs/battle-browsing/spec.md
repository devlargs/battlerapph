# Spec Delta

## ADDED Requirements

### Requirement: Verse text matching
A battle SHALL match on verse text when the trimmed query has at least 3 characters and every query word is the start of some word in the battle's lyrics or speaker names. The words do not have to be in the same line. Queries shorter than 3 characters SHALL NOT match on verse text.

#### Scenario: Matching on lyrics
- **WHEN** a visitor searches `entab` and a battle's lyrics contain `entablado`
- **THEN** that battle is listed even though its name and participants do not match

#### Scenario: Words from different lines
- **WHEN** a visitor searches `ulan payong` and a battle has `ulan` in one line and `payong` in another
- **THEN** that battle matches on verse text

#### Scenario: Short query skips lyrics
- **WHEN** a visitor searches `en`
- **THEN** battles are matched on name, slug, hashtags, participants and close spellings only
