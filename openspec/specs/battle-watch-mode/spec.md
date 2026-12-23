# battle-watch-mode Specification

## Purpose
Defines watch mode: a full-screen player with lyrics that follow the video, for reading a battle bar by bar.

## Requirements

### Requirement: Full-screen layout
`/battles/<id or slug>/watch` SHALL show the video and a lyrics sidebar with no site header or footer, accept `t` for the start time, and ask search engines not to index it.

#### Scenario: Opening watch mode
- **WHEN** a visitor opens a battle's watch address
- **THEN** only the player and lyrics sidebar are shown

### Requirement: Missing content states
Watch mode SHALL say "No synced lyrics for watch mode yet." when the battle has no timed lyrics, and "No YouTube video linked" when it has no video.

#### Scenario: Battle without timed lyrics
- **WHEN** a visitor opens watch mode for a battle without timed lyrics
- **THEN** the "No synced lyrics" message is shown

### Requirement: Lyrics follow playback
In synced view the line being spoken SHALL be highlighted and kept centred while playing, pausing the auto-scroll for 2.5 seconds after the visitor scrolls. Clicking a line SHALL jump to it and play.

#### Scenario: Manual scroll
- **WHEN** a visitor scrolls the lyrics during playback
- **THEN** auto-scroll stops for 2.5 seconds before resuming

### Requirement: Reading settings
The settings panel SHALL offer: synced or plain view; all emcees or one emcee; rhyme highlights on or off (or "No rhyme tags on this battle yet."); and text size 85–160% in steps of 5, default 100%.

#### Scenario: Larger text
- **WHEN** a visitor raises text size to 120%
- **THEN** the lyrics are drawn at 120%

### Requirement: Single-emcee filter
Choosing one emcee SHALL hide the other emcees' lines and skip playback past them.

#### Scenario: Following one emcee
- **WHEN** a visitor picks one emcee and playback reaches another emcee's verse
- **THEN** playback skips ahead to the chosen emcee's next line

### Requirement: Remembered preferences
View, text size, sidebar light/dark theme (default light, separate from the site theme), emcee filter, rhyme highlights (default on) and navigation expanded state SHALL be remembered on the device.

#### Scenario: Returning to watch mode
- **WHEN** a visitor who chose plain view opens watch mode again
- **THEN** it opens in plain view

### Requirement: Verse groups and references
Verse groups SHALL be shown as cards with an "Explain"/"Hide" toggle for their explanation, and references SHALL be shown as chips on their lines.

#### Scenario: Explaining a verse group
- **WHEN** a visitor clicks "Explain" on a verse group
- **THEN** the group's explanation is shown

### Requirement: No unsaved line corrections
Watch mode SHALL NOT offer a control to suggest a correction to a lyric line, or mark a line as pending review, until such a correction is stored for admins to review. The site SHALL NOT tell visitors that corrections are sent from a transcript while no such control exists.

#### Scenario: Viewing a line
- **WHEN** a visitor views lyrics in watch mode
- **THEN** no line offers a correction control and no line shows "pending review"

#### Scenario: Footer submissions copy
- **WHEN** a visitor opens the Submissions & contact dialog
- **THEN** it does not claim corrections can be sent from a battle transcript

### Requirement: League reference links
A league highlight chip SHALL link to the events list filtered by that league (`/events?league=<league id>`), and SHALL NOT link to a `/leagues` path. A league highlight with no target league SHALL be shown as a chip without a link.

#### Scenario: Highlighting the battle's own league
- **WHEN** a line highlights the league the battle belongs to (id `lg_1`, slug `fliptop`)
- **THEN** its chip links to `/events?league=lg_1`

#### Scenario: Highlighting another league
- **WHEN** a line highlights a league with id `lg_2` that the battle does not belong to
- **THEN** its chip links to `/events?league=lg_2`

### Requirement: Playback redraws only the lyrics
While the video plays in watch mode, only the lyrics that follow playback SHALL update as the position advances; the rest of the watch page SHALL NOT redraw on each position update.

#### Scenario: Video playing in synced view
- **WHEN** the video plays in synced view
- **THEN** the spoken line is highlighted as it advances and the surrounding watch page is not redrawn on each position update

### Requirement: Start time lands on its line
When watch mode opens with a start time `t` in synced view, the lyrics SHALL scroll to the line spoken at `t` and highlight it once the lyrics are shown, without waiting for the video to play. This happens once per visit; afterwards the usual follow-playback rules apply.

#### Scenario: Opening watch mode from a line link
- **WHEN** a visitor opens `/battles/<id>/watch?t=754` and the line at 12:34 is far down the transcript
- **THEN** the lyrics are scrolled so that line is in view and highlighted, while the video is still paused

#### Scenario: Opening watch mode without a start time
- **WHEN** a visitor opens `/battles/<id>/watch` with no `t`
- **THEN** the lyrics start at the top as before
