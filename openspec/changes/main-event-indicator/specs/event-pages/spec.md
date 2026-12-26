# Spec Delta

## ADDED Requirements

### Requirement: Main event on the event page
An event page SHALL mark the event's main event battle with the label "Main event" beside its name in the lineup, in the page as first served. No other battle SHALL carry the label, and an event with no main event SHALL show none. The label SHALL NOT change the order of the battles and SHALL stay visible when results are hidden.

#### Scenario: Event with a main event
- **WHEN** a visitor opens an event whose main event is its second most viewed battle
- **THEN** that battle is still listed second and is the only one labelled "Main event"

#### Scenario: Event without a main event
- **WHEN** a visitor opens an event with no main event set
- **THEN** no battle is labelled "Main event"
