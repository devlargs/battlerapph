## MODIFIED Requirements

### Requirement: Link to the lyrics
When the battle has a transcript, the page header SHALL show a "Read the lyrics" link beside "Watch mode" that jumps to the top of the transcript, leaving it visible below the site's sticky header. It SHALL be a link in the page as first served.

#### Scenario: Jumping to the lyrics
- **WHEN** a visitor on a phone taps "Read the lyrics"
- **THEN** the page moves to the top of the transcript, and it is not covered by the sticky header

#### Scenario: Lyrics without a video
- **WHEN** a battle has lyrics but no video
- **THEN** "Read the lyrics" is shown without "Watch mode"

#### Scenario: No transcript
- **WHEN** a battle has no transcript
- **THEN** no "Read the lyrics" link is shown

### Requirement: Draft lyrics are marked
While a battle's verses are not published, the battle page SHALL show a "Draft" badge with an icon beside the lyrics' text size control, or directly above the lyrics when they have no such control. The badge SHALL NOT be part of the lyrics heading's text. Published lyrics and battles without lyrics SHALL show no badge.

#### Scenario: Unchecked lyrics
- **WHEN** a visitor opens a battle whose verses are "In Progress"
- **THEN** "Draft" with an icon is shown beside the text size control

#### Scenario: Unchecked lyrics without timed lines
- **WHEN** a visitor opens a battle whose unpublished lyrics have no timed lines
- **THEN** "Draft" with an icon is shown directly above the lyrics

#### Scenario: Published lyrics
- **WHEN** a visitor opens a battle whose verses are published
- **THEN** no "Draft" badge is shown

### Requirement: Lyrics heading names the battle
When a battle has lyrics, they SHALL have a visually hidden heading, in the page as first served, reading "<A> vs <B> lyrics & verses" for a one-on-one, and the battle's name followed by "lyrics & verses" otherwise. The page SHALL NOT show that title or a count of bars above the lyrics.

#### Scenario: One-on-one
- **WHEN** a screen reader user moves by headings on the battle of Loonie and Zaito
- **THEN** the heading of the lyrics reads "Loonie vs Zaito lyrics & verses"

#### Scenario: Nothing repeated above the lyrics
- **WHEN** a visitor opens a battle with timed lyrics
- **THEN** the lyrics panel starts with the text size control, with no title and no bar count above it
