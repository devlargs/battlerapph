# Spec Delta

## Purpose

Defines the mobile app's battle screen, which combines the website's battle page and watch mode: the video, synced lyrics, battle details, and how a link or a time opens it.

## ADDED Requirements

### Requirement: One screen with a pinned video
The battle screen SHALL show the battle's YouTube video pinned at the top, without autoplay, and below it two tabs: **Lyrics** and **Battle**. Switching tabs or scrolling SHALL NOT interrupt playback. A battle without a video SHALL show "No video linked" in the player's place.

#### Scenario: Switching tabs while playing
- **WHEN** the video is playing and the user switches from Lyrics to Battle
- **THEN** the video keeps playing from the same position

#### Scenario: No video
- **WHEN** a battle has no YouTube video
- **THEN** the screen shows "No video linked" and both tabs still work

### Requirement: Which tab opens
Opening a battle from a list, search or a `/battles/<id or slug>` link SHALL show the Battle tab. Opening a `/battles/<id or slug>/watch` link, or a verse result SHALL show the Lyrics tab. A battle that does not exist SHALL show "Page not found".

#### Scenario: Watch link
- **WHEN** a user opens `https://battlerapph.com/battles/<slug>/watch`
- **THEN** the battle screen opens on Lyrics

### Requirement: Start time and line links
A link with `t` (seconds, 0 or more) SHALL start the video at that time. A link to a line SHALL start the video at that line and show it. An invalid `t` SHALL be ignored.

#### Scenario: Link with a time
- **WHEN** a user opens a battle link with `t=95`
- **THEN** the video starts at 1:35 when played

### Requirement: Battle tab
The Battle tab SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), each emcee with picture, record and description leading to their profile, the official judges with their votes and comments (or "No official decision recorded"), and the other battles from the same event.

#### Scenario: Opening an emcee
- **WHEN** a user taps an emcee on the Battle tab
- **THEN** that emcee's profile opens

### Requirement: Synced lyrics
In synced view the Lyrics tab SHALL highlight the line being spoken and keep it centred while playing, pausing the auto-scroll for 2.5 seconds after the user scrolls. Before the first line's time no line SHALL be highlighted. Tapping a line SHALL jump the video to it and play. A battle without timed lyrics SHALL say "No synced lyrics for watch mode yet."

#### Scenario: Following playback
- **WHEN** the video plays past the start of the next line
- **THEN** that line becomes highlighted and scrolls to the centre

#### Scenario: Video still in its intro
- **WHEN** the first line is at 4:33 and the video is at 0:01
- **THEN** no line is highlighted

#### Scenario: Tapping a line
- **WHEN** a user taps a line
- **THEN** the video jumps to that line's time and plays

#### Scenario: User scrolls during playback
- **WHEN** a user scrolls the lyrics while the video plays
- **THEN** auto-scroll pauses and resumes 2.5 seconds after scrolling stops

### Requirement: Lyrics settings
A settings sheet on the Lyrics tab SHALL offer synced or plain view, all emcees or one emcee, rhyme highlights on or off (or "No rhyme tags on this battle yet."), and text size 85-160% in steps of 5 (default 100%). Choosing one emcee SHALL hide the other emcees' lines and skip playback past them. These choices SHALL be remembered on the device.

#### Scenario: One emcee
- **WHEN** a user filters to one emcee and plays the video
- **THEN** only that emcee's lines are shown and playback skips the other emcees' parts

#### Scenario: Remembered text size
- **WHEN** a user sets the text size to 120% and later opens another battle
- **THEN** the lyrics are shown at 120%

### Requirement: Verse groups, references and annotations
The Lyrics tab SHALL show verse groups as cards with an "Explain"/"Hide" toggle and references as chips on their lines, as watch mode does on the website. Lines with annotations SHALL show how many there are and list them when opened, read-only.

#### Scenario: Explaining a verse group
- **WHEN** a user taps "Explain" on a verse group
- **THEN** its explanation is shown and the button reads "Hide"

### Requirement: Landscape plays full screen
Turning the phone to landscape on the battle screen SHALL show the video full screen. Turning it back SHALL return to the screen with the same tab and playback position.

#### Scenario: Rotating while playing
- **WHEN** a user rotates the phone to landscape during playback, then back
- **THEN** the video fills the screen, then the battle screen returns with playback continuing

### Requirement: Smooth playback
While the video plays, only the lyric highlight and scroll position SHALL update as the position advances. The rest of the screen SHALL NOT redraw on each position update.

#### Scenario: Long battle
- **WHEN** a 20-minute battle plays through
- **THEN** the Battle tab and the player controls do not flicker or reload
