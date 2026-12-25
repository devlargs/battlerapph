## ADDED Requirements

### Requirement: Section order
The battle page's sections SHALL come in this order in the page as served: video, emcee section, transcript, judges' decision, reviews, battle facts, other battles from the event, other battles of each emcee. Small screens SHALL show them in one column in that order, never reordered by styling alone.

#### Scenario: Lyrics on a phone
- **WHEN** a visitor opens Damsa vs Towpher on a 412×823 screen
- **THEN** the first lyric line is within two and a half screens of the top, and the decision comes after the lyrics

#### Scenario: Keyboard order
- **WHEN** a visitor on a phone-sized screen moves through the page with the Tab key or a screen reader
- **THEN** the sections are reached in the order they are seen

### Requirement: Transcript beside the page on wide screens
On wide screens the transcript SHALL be in a second column beside the other sections, starting level with the video.

#### Scenario: Wide screen
- **WHEN** a visitor opens a battle with a long transcript on a wide screen
- **THEN** the transcript is in the second column from the top, and the decision follows the emcee section in the first column with no extra gap

### Requirement: Link to the lyrics
When the battle has a transcript, the page header SHALL show a "Read the lyrics" link beside "Watch mode" that jumps to the transcript heading, leaving the heading visible below the site's sticky header. It SHALL be a link in the page as first served.

#### Scenario: Jumping to the lyrics
- **WHEN** a visitor on a phone taps "Read the lyrics"
- **THEN** the page moves to the transcript heading, and the heading is not covered by the sticky header

#### Scenario: Lyrics without a video
- **WHEN** a battle has lyrics but no video
- **THEN** "Read the lyrics" is shown without "Watch mode"

#### Scenario: No transcript
- **WHEN** a battle has no transcript
- **THEN** no "Read the lyrics" link is shown

### Requirement: Long transcripts on small screens
On small screens a transcript of more than 60 lines SHALL show its first 40 lines and a "Show all <n> lines" button that reveals the rest and moves keyboard focus to the first revealed line. Every line SHALL be in the served HTML. Opening the page with the anchor of a folded line SHALL show the whole transcript and jump to that line. Wide screens, printing and visitors without scripts SHALL get every line with no button.

#### Scenario: Reaching the decision
- **WHEN** a visitor on a phone opens a battle with 394 lines
- **THEN** 40 lines are shown, followed by "Show all 394 lines" and then the decision

#### Scenario: Showing everything
- **WHEN** the visitor presses "Show all 394 lines"
- **THEN** all lines are shown, the button is gone and focus is on line 41

#### Scenario: Link to a folded line
- **WHEN** a visitor on a phone opens a link to line 300
- **THEN** the whole transcript is shown and line 300 is in view and highlighted

#### Scenario: Short transcript
- **WHEN** a transcript has 60 lines or fewer
- **THEN** every line is shown and there is no button

#### Scenario: Crawler
- **WHEN** a crawler fetches a battle page
- **THEN** the HTML contains every line's text and anchor
