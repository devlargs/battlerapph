# battle-detail Specification

## Purpose
Defines the battle page: the video, who battled, the official judges' decision, related battles and the transcript.

## Requirements

### Requirement: Battle page address
`/battles/<id or slug>` SHALL show the battle, accept an optional `t` (seconds, 0 or more) for the video start, and show a not-found page when no battle matches.

#### Scenario: Unknown battle
- **WHEN** a visitor opens a battle address that matches nothing
- **THEN** a not-found page is shown

### Requirement: Battle header
The page SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), a link back to all battles, and a "Copy link" button that copies the address and confirms "Link copied to clipboard". The league SHALL link to the event list filtered to that league, the event to its event page, each emcee name in the heading to that emcee's profile, and "All battles" to `/battles`; these SHALL be links in the page as first served, not only after it loads.

#### Scenario: Copying the link
- **WHEN** a visitor clicks "Copy link"
- **THEN** the page address is copied and the confirmation toast appears

#### Scenario: Opening the event from a battle
- **WHEN** a visitor clicks the event name above the battle heading
- **THEN** that event's page opens

#### Scenario: Opening the league's events
- **WHEN** a visitor clicks the league name above the battle heading
- **THEN** the event list opens filtered to that league

#### Scenario: Emcee in the heading
- **WHEN** a visitor clicks an emcee's name in the "A vs B" heading
- **THEN** that emcee's profile opens

#### Scenario: Links in the served page
- **WHEN** a crawler fetches a battle page without running scripts
- **THEN** the page contains links to `/battles`, the event page and each emcee's profile

### Requirement: Video
The page SHALL embed the battle's YouTube video without autoplay, starting at `t` when given, or show "No video linked" when there is none.

#### Scenario: Shared timestamp
- **WHEN** a visitor opens the battle with `?t=90`
- **THEN** the video starts at 1:30

### Requirement: Emcee cards
The page SHALL show each emcee with picture, name linking to their profile, their overall win–loss record and short description.

#### Scenario: Visiting an emcee
- **WHEN** a visitor clicks an emcee's name
- **THEN** that emcee's profile opens

### Requirement: Judges' decision
The page SHALL list each official judge with their name, who they voted for and their comment, or "No official decision recorded" when there are none.

#### Scenario: Battle without judging
- **WHEN** a battle has no judges recorded
- **THEN** the judges tab says "No official decision recorded"

### Requirement: Transcript
The page SHALL show the lyrics grouped by round and speaker, each line with its MM:SS time and its own link anchor. Clicking a line SHALL jump the video to it; opening the page with a line anchor SHALL jump there once the video is ready. Without lyrics the panel SHALL say "No transcript yet".

#### Scenario: Clicking a line
- **WHEN** a visitor clicks a transcript line
- **THEN** the video jumps to that line's time

#### Scenario: Shared line link
- **WHEN** a visitor opens a link ending in a line anchor
- **THEN** the video jumps to that line once ready

### Requirement: Watch mode entry
When the battle has both lyrics and a video, the page SHALL offer a "Watch mode" button that opens watch mode at the same start time.

#### Scenario: No lyrics
- **WHEN** a battle has a video but no lyrics
- **THEN** no "Watch mode" button is shown

### Requirement: More from the event
The page SHALL list the other battles from the same event, under a "More from <event>" heading that links to the event page.

#### Scenario: Event with several battles
- **WHEN** a battle's event has other battles
- **THEN** they appear under "More from" the event name

#### Scenario: Heading opens the event
- **WHEN** a visitor clicks the "More from" heading
- **THEN** that event's page opens

### Requirement: Playback does not redraw the page
While the battle video plays, the battle page SHALL NOT redraw because the playback position advanced; it SHALL redraw only on visitor actions or player state changes (ready, play, pause). Jumping to a transcript line SHALL still seek the video.

#### Scenario: Video playing
- **WHEN** the video plays for several seconds with no visitor action
- **THEN** the battle page is not redrawn as the position advances

#### Scenario: Jump to a line
- **WHEN** a visitor jumps to a transcript line
- **THEN** the video seeks to that line's time
