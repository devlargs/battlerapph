# Spec Delta

## MODIFIED Requirements

### Requirement: Event cards
The event list SHALL lay events out as a grid of cards, two across on phones and more on wider screens. Each event card SHALL show picture, league, name and date, and, when the event has a venue, a link to it that reads as the venue's name. When filters match nothing the list SHALL offer "Clear filters".

#### Scenario: Clearing filters
- **WHEN** a visitor clicks "Clear filters" on an empty result
- **THEN** the query and league filter are removed

#### Scenario: Card grid
- **WHEN** a visitor opens `/events` on a phone
- **THEN** events are shown as cards two across, each with its picture, league, name and date

#### Scenario: Opening an event from its card
- **WHEN** a visitor clicks anywhere on an event card outside the venue link
- **THEN** that event's page opens

#### Scenario: Venue named on the card
- **WHEN** an event held at "The TakeOver Lounge" is listed
- **THEN** its card has a link reading "The TakeOver Lounge" to that venue's page
