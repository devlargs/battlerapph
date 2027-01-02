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
Watch mode SHALL say "No video yet" when the battle has no video, otherwise "No synced lyrics for watch mode yet." when it has no timed lyrics. Both SHALL link back to the battle.

#### Scenario: Battle without timed lyrics
- **WHEN** a visitor opens watch mode for a battle with a video but without timed lyrics
- **THEN** the "No synced lyrics" message is shown

#### Scenario: Battle without a video
- **WHEN** a visitor opens watch mode for a battle that has no video yet
- **THEN** "No video yet" is shown with a link back to the battle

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
Choosing one emcee SHALL hide the other emcees' lines and skip playback past them. Emcees whose lines are credited to their side together SHALL be offered as that side, not one by one.

#### Scenario: Following one emcee
- **WHEN** a visitor picks one emcee and playback reaches another emcee's verse
- **THEN** playback skips ahead to the chosen emcee's next line

#### Scenario: Following one side
- **WHEN** a visitor opens the filter on a 2 vs 2 battle whose verses are credited to "Loonie/Abra" and "Shehyee/Smugglaz"
- **THEN** the choices are All, "Loonie/Abra" and "Shehyee/Smugglaz"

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

### Requirement: League reference links
A league highlight chip SHALL link to that league's page (`/leagues/<slug or id>`). A league highlight with no target league SHALL be shown as a chip without a link.

#### Scenario: Highlighting the battle's own league
- **WHEN** a line highlights the league the battle belongs to (id `lg_1`, slug `fliptop`)
- **THEN** its chip links to `/leagues/fliptop`

#### Scenario: Highlighting another league
- **WHEN** a line highlights a league with id `lg_2` and slug `motus` that the battle does not belong to
- **THEN** its chip links to `/leagues/motus`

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

### Requirement: Line actions on the line in reach
In synced and plain view, the "Annotate" and "Suggest correction" actions SHALL be shown on one line at a time: the line holding keyboard focus or the line under the pointer, whichever the visitor used last, else the line whose annotations are open, else (synced view) the line now playing. Keyboard focus inside a line that is being edited SHALL NOT keep the actions from showing on another line under the pointer. Activating a line SHALL still seek the video. The page SHALL NOT repeat these actions or their icons on every line.

#### Scenario: Hovering a line
- **WHEN** a visitor points at a line in watch mode
- **THEN** "Annotate" and "Suggest correction" show on that line

#### Scenario: Pointing at the next line after sending a correction
- **WHEN** a visitor sends a correction with Enter and then moves the pointer to another line
- **THEN** "Annotate" and "Suggest correction" show on the line under the pointer

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a line in watch mode and keeps tabbing
- **THEN** focus reaches that line's "Annotate" and "Suggest correction" before the next line

#### Scenario: Watch page weight
- **WHEN** the watch page of a 394-line battle has loaded its lyrics
- **THEN** it holds no more than a few icon graphics for line actions, whatever the number of lines

### Requirement: Light server page
The HTML the server sends for a watch page SHALL hold the battle's title, its league and event, the video area and plain links to the battle page, and SHALL NOT hold the transcript, drawn or as embedded data. It SHALL stay under 50 KB uncompressed. The lyrics SHALL load in the browser.

#### Scenario: No transcript in the HTML
- **WHEN** the uncompressed HTML of `/battles/damsa-vs-towpher/watch` is fetched
- **THEN** it is under 50 KB and contains none of the battle's lines

#### Scenario: Scripts blocked
- **WHEN** a visitor with scripts blocked opens `/battles/damsa-vs-towpher/watch`
- **THEN** the page shows the battle's title and a "Read the full transcript" link to `/battles/damsa-vs-towpher`

#### Scenario: Lyrics loading
- **WHEN** a visitor opens a watch address directly and the lyrics have not arrived yet
- **THEN** the title, video area and links are shown with a loading message, and the player and lyrics replace them once loaded

#### Scenario: Lyrics fail to load
- **WHEN** the browser cannot load the lyrics
- **THEN** an error message is shown with a "Back to battle" link

### Requirement: Watch page main landmark
The watch page's content SHALL sit in a single `<main>` landmark.

#### Scenario: Screen reader landmarks
- **WHEN** a screen reader user lists the landmarks of a watch page
- **THEN** there is one main landmark and it holds the player and lyrics

### Requirement: Navigation jumps land on their line
Clicking a round, an emcee under "Speaking" or a bar in the watch navigation SHALL seek the video to the first line of that part and at once scroll the lyrics so that line is centred, in synced and plain view, whether the video is playing, paused or buffering, and also within 2.5 seconds of a manual scroll. When the emcee filter hides that line, the lyrics SHALL scroll to the next line shown.

#### Scenario: Jumping to an emcee's verse
- **WHEN** a visitor in round 2 clicks "GL" under "Speaking" and GL's round 2 starts at 23:15
- **THEN** the lyrics are centred on GL's 23:15 line straight away, before the video has finished buffering

#### Scenario: Jumping in plain view
- **WHEN** a visitor in plain view clicks "R3"
- **THEN** the lyrics scroll to the first line of round 3

### Requirement: Jumps hold until the video arrives
After any jump, the highlight SHALL stay on the new position while the player still reports the old one. A jump made before the video has loaded SHALL be applied once it is ready.

#### Scenario: Player still reports the old position
- **WHEN** a visitor jumps from 16:11 to 23:15 and the player reports 16:11 for another second
- **THEN** the 23:15 line stays highlighted and the lyrics do not return to 16:11

#### Scenario: Jumping before the video has loaded
- **WHEN** a visitor clicks "R2" while the video is still loading
- **THEN** the lyrics scroll to round 2 and the video starts there once it is ready

### Requirement: Highlight only while a line is being said
A line SHALL count as being spoken from its own time until the next line's time, and the last line until the video ends. Before the first line's time no line, speaker name or verse group SHALL be highlighted, no round or emcee SHALL be marked as current in the navigation, and the lyrics SHALL NOT scroll by themselves.

#### Scenario: Video still in its intro
- **WHEN** the first line is at 4:33 and the video is at 0:01
- **THEN** no line is highlighted, and neither "R1" nor an emcee under "Speaking" is marked as current

#### Scenario: Reaching the first line
- **WHEN** the video reaches 4:33
- **THEN** the 4:33 line is highlighted, and stays so until the next line's time

#### Scenario: Going back to the intro
- **WHEN** a visitor moves the video from 10:00 back to 1:00 and the first line is at 4:33
- **THEN** no line is highlighted

### Requirement: Emcee and event reference links
A chip that highlights an emcee or an event SHALL link to its page by slug, whether or not it is part of the battle. A record without a slug SHALL be linked by id.

#### Scenario: Emcee who is not in the battle
- **WHEN** a line highlights an emcee with slug `loonie` who did not take part in the battle
- **THEN** its chip links to `/emcees/loonie`

### Requirement: Jump back to the verse being said
While the video plays and the line being said is outside the visible lyrics, in synced or plain view, a "Jump to verse" button with that line's time SHALL float over the bottom of the lyrics. Pressing it SHALL centre that line at once and SHALL NOT move the video. The button SHALL NOT be shown while the video is paused, nor while the line is in view, except to skip the intro or a long break.

#### Scenario: Scrolled away during playback
- **WHEN** the video plays at 2:45 and a visitor scrolls the lyrics until the 2:45 line is out of view
- **THEN** "Jump to verse 2:45" is shown, and pressing it centres the 2:45 line while the video plays on

#### Scenario: Plain view
- **WHEN** a visitor in plain view plays the video and the line being said is further down
- **THEN** the button is shown and pressing it scrolls to that line

#### Scenario: Line in view
- **WHEN** the video plays, the line being said is visible and the next line is 3 seconds after it
- **THEN** the button is not shown

#### Scenario: Paused video
- **WHEN** the video is paused and the visitor scrolls away
- **THEN** the button is not shown

### Requirement: Skip the intro to the first verse
While the video plays before the first line's time, the "Jump to verse" button SHALL be shown with the time of the first line, and pressing it SHALL move the video there and centre that line. With an emcee filter on, the first line SHALL be the first one of the chosen emcee.

#### Scenario: Video still in its intro
- **WHEN** the first line is at 2:38 and the video plays at 0:10
- **THEN** "Jump to verse 2:38" is shown, and pressing it plays the video from 2:38 with that line centred

### Requirement: Skip a long break to the next verse
When the next line starts 15 seconds or more after the line being said and that line is in view, the "Jump to verse" button SHALL be shown with the next line's time while the video plays, from 8 seconds after the current line's time until 3 seconds before the next line. Pressing it SHALL move the video to the next line and centre it.

#### Scenario: Break between two lines
- **WHEN** a line is at 1:01, the next one is at 1:49 and the video plays at 1:15 with the 1:01 line in view
- **THEN** "Jump to verse 1:49" is shown, and pressing it plays the video from 1:49 with that line centred

#### Scenario: Line just said
- **WHEN** the same video plays at 1:04
- **THEN** the button is not shown

#### Scenario: Next line about to start
- **WHEN** the same video plays at 1:47
- **THEN** the button is not shown

#### Scenario: After the last line
- **WHEN** the video plays on after the last line and that line is in view
- **THEN** the button is not shown

### Requirement: Line a skipped break leads to
The line a break is skipped to SHALL NOT be a round marker and, with an emcee filter on, SHALL be one of the chosen emcee.

#### Scenario: Round change during a break
- **WHEN** a line at 2:03 is followed by a "Round 2" marker at 2:20 and a line at 2:40, and the video plays at 2:15
- **THEN** "Jump to verse 2:40" is shown

### Requirement: Going back comes before skipping a break
While the line being said is out of view during a long break, the "Jump to verse" button SHALL go back to that line, without moving the video, instead of skipping the break.

#### Scenario: Scrolled away during a break
- **WHEN** a line is at 1:01, the next one is at 1:49, the video plays at 1:15 and the 1:01 line is out of view
- **THEN** "Jump to verse 1:01" is shown, and pressing it centres that line without moving the video

### Requirement: Speaker colours follow the result
When a battle has a decided result, watch mode SHALL colour the winning side's emcees blue and every other side's red, in the navigation, speaker names, verse groups and the current line's time, whatever order they are listed in. When no result singles out a side, or while Hide results is on, every emcee SHALL have the same neutral colour. People who are not in the battle, such as judges, SHALL always be neutral.

#### Scenario: Winning side listed second
- **WHEN** a visitor watches "Loonie/Abra vs Shehyee/Smugglaz", which Shehyee and Smugglaz won
- **THEN** "Shehyee/Smugglaz" is blue and "Loonie/Abra" is red

#### Scenario: No winner recorded
- **WHEN** a visitor watches a battle with no recorded winner
- **THEN** neither emcee is blue or red

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on watches a decided battle
- **THEN** neither emcee is blue or red

### Requirement: Reaching every speaker of a round
When the names under "Speaking" do not fit their row, the row SHALL scroll sideways by touch, and a visitor with a mouse or trackpad SHALL get previous and next buttons beside the "Speaking" label. Each button SHALL move the row along, and SHALL be disabled when that end is reached. When the speaker changes, the row SHALL bring the current speaker into view. When all names fit, or the navigation is collapsed, the buttons SHALL NOT be shown.

#### Scenario: Judges past the edge
- **WHEN** a visitor with a mouse opens the judging round of "Poison13 vs Keelan" and only GL and Zend Luke fit
- **THEN** pressing the next button brings the following judges into view, and they can be clicked

#### Scenario: On a phone
- **WHEN** a visitor swipes the row on a phone
- **THEN** the following judges come into view and can be tapped, and the expand and collapse button stays on screen

#### Scenario: End of the row
- **WHEN** the last judge is in view
- **THEN** the next button is disabled

#### Scenario: Next judge starts speaking
- **WHEN** playback reaches a judge whose name is past the edge
- **THEN** the row moves to show that judge's name

#### Scenario: Names that fit
- **WHEN** a round has two emcees and both names fit
- **THEN** no previous or next button is shown

### Requirement: Verse group reference links
Clicking the chip of a referenced verse group in another battle SHALL pause the video being watched and open that battle's watch mode in the same tab, with its lyrics at the group's first line and its video playing from there. If the browser refuses to start the video, it SHALL wait at that time. Opening the chip in a new tab with the browser's own controls SHALL keep working.

#### Scenario: Group of another battle
- **WHEN** a visitor watching a battle clicks the chip of "12 month bars", which starts at 18:21 in Mhot vs Onaks
- **THEN** the video pauses, watch mode of Mhot vs Onaks opens in the same tab, and its video plays from 18:21

#### Scenario: Going back
- **WHEN** the visitor left the first battle at 5:10 and presses the browser's Back button
- **THEN** the first battle's watch mode opens at 5:10

#### Scenario: Shared address
- **WHEN** the address of the opened watch page is copied and opened by someone else
- **THEN** it opens at 18:21 like any watch link with a start time

### Requirement: Verse group of the same battle
Clicking the chip of a referenced verse group of the battle being watched SHALL move the video to the group's first line, play it and bring that line into view, without leaving the page.

#### Scenario: Group earlier in the battle
- **WHEN** a visitor clicks the chip of a group that starts at 2:45 of the same battle
- **THEN** the video plays from 2:45 and that line is in view

### Requirement: A single-emcee filter never hides an opened group
Opening a verse group from its chip SHALL turn the single-emcee filter off when the group is in another battle, or when the filter hides the group's first line.

#### Scenario: Filtered to the other emcee
- **WHEN** a visitor follows only Onaks and clicks the chip of a group of Mhot in the same battle
- **THEN** the filter goes back to All and the video plays from the group

### Requirement: Verse group chip names the battle
The chip of a referenced verse group SHALL show the group's name, followed by the battle's name when the group is in another battle.

#### Scenario: Group of another battle
- **WHEN** a line references "12 month bars" of Mhot vs Onaks in another battle
- **THEN** its chip contains "12 month bars · Mhot vs Onaks"

### Requirement: Rhymes are marked as they are said
In synced view with rhyme highlights on, each rhyme of the line being said SHALL fill with its colour from left to right, like a marker, in order and at a time estimated from the line's start and the next line's. Rhymes already said SHALL stay filled; later ones SHALL keep the light highlight, also after pausing or seeking back. With reduced motion set, the fill SHALL appear without the sweep. Plain view SHALL keep the light highlight.

#### Scenario: Line being said
- **WHEN** playback is halfway through a line with a rhyme at its start and one at its end
- **THEN** the first is filled and the second is not yet

#### Scenario: Long pause after a line
- **WHEN** a short line is followed by 30 seconds of cheering
- **THEN** its rhymes are filled within the first seconds, not spread over the 30

#### Scenario: Paused
- **WHEN** the visitor pauses in the middle of a line
- **THEN** the rhymes after that point stay unfilled until playback goes on

#### Scenario: Seeking back
- **WHEN** the visitor jumps back to an earlier line
- **THEN** the highlights of the lines after it show the light highlight again
