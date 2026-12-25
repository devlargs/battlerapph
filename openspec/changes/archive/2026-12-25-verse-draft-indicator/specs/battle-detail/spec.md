# battle-detail

## ADDED Requirements

### Requirement: Draft lyrics are marked
While a battle's verses are not published, the lyrics heading on the battle page SHALL show a "Draft" badge with an icon beside the title. The badge SHALL NOT be part of the heading's text. Published lyrics and battles without lyrics SHALL show no badge.

#### Scenario: Unchecked lyrics
- **WHEN** a visitor opens a battle whose verses are "In Progress"
- **THEN** the lyrics heading shows "Draft" with an icon beside it

#### Scenario: Published lyrics
- **WHEN** a visitor opens a battle whose verses are published
- **THEN** no "Draft" badge is shown

### Requirement: Draft badge explains itself
Hovering the "Draft" badge with a mouse or pressing it SHALL show a note saying that the lyrics have not been checked by hand yet and that a person will transcribe them later on. A pressed note SHALL stay open until the badge is pressed again, the visitor presses elsewhere, moves keyboard focus away or presses Escape. The note SHALL stay within the screen at 320 px wide.

#### Scenario: Hovering the badge
- **WHEN** a visitor moves the mouse over the badge
- **THEN** the note is shown, and it closes shortly after the mouse leaves the badge and the note

#### Scenario: Pressing the badge on a phone
- **WHEN** a visitor taps the badge
- **THEN** the note is shown and stays until they tap the badge again or tap elsewhere
