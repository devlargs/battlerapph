## ADDED Requirements

### Requirement: Adding battles from a video playlist
The "Add multiple" window SHALL offer an "Add from video playlist" switch, off at first. While it is on, the window SHALL take a YouTube playlist link instead of a typed lineup and add its battle videos to the list in playlist order, each with its link and with the emcees, format and name read from the title. Names SHALL be matched as in a pasted lineup. Reading a playlist SHALL save nothing.

#### Scenario: Event playlist
- **WHEN** a superadmin turns the switch on and enters the link of a playlist with "Motus Battle - Nad vs Maharlika" and "Motus Battle - Artnonymous VS Mvrk Cvlizto"
- **THEN** two 1v1 battles are in the list with those emcees and their video links, no winner is picked, and nothing is saved

#### Scenario: Title with uneven sides
- **WHEN** a battle video's title fits no format, such as "2 emcees vs 1"
- **THEN** a battle is added with its name and link, and its emcees are left to pick

#### Scenario: Playlist cannot be read
- **WHEN** the text is not a playlist link, or the playlist is private or missing
- **THEN** the reason is shown at the field, the link stays, and the list does not change

#### Scenario: Switching back
- **WHEN** a superadmin turns the switch off
- **THEN** the typed lineup is offered again and the battles in the list stay

### Requirement: Playlist videos left out
A playlist video SHALL NOT be added when its title does not have the word "vs", when it is already in the list, or when a battle on the site already uses it. The window SHALL name the videos left out with the reason.

#### Scenario: Video that is not a battle
- **WHEN** the playlist also has "Motus Battle - Trailer"
- **THEN** no battle is added for it and the window names it as not a battle

#### Scenario: Battle already on the site
- **WHEN** a video of the playlist is already used by a battle on the site
- **THEN** it is not added and the window names it as already on the site

#### Scenario: Same playlist twice
- **WHEN** a superadmin enters the same playlist again while its battles are in the list
- **THEN** no battle is added a second time

### Requirement: Playing a video while adding battles
In the "Add multiple" window, a YouTube link that is entered (Enter, or leaving the field) SHALL be shown as a link instead of a text field, with a button that brings the field back to change it. Clicking the link SHALL play the video in the console's floating player, as on the Battles list, without closing the window. An entered text that is not a YouTube video link SHALL stay in the field with an error.

#### Scenario: Checking who won
- **WHEN** a superadmin pastes a battle's YouTube link, presses Enter and clicks the link that replaces the field
- **THEN** the video plays in the floating player over the window, and the winner can be picked while it plays

#### Scenario: Wrong link
- **WHEN** a superadmin clicks the button to change the link
- **THEN** the text field is back with the link in it

#### Scenario: Not a video link
- **WHEN** a superadmin enters "https://vimeo.com/123"
- **THEN** the field stays and says it is not a YouTube video link

### Requirement: Main event while adding battles
Each battle in the "Add multiple" window SHALL offer a "Main event" switch, off at first. While it is on for one battle, the other battles SHALL NOT show it. When the picked event already has a main event on the site, the window SHALL name that battle and offer no switch, except on a battle that already has it on, which SHALL say that it replaces the current one.

#### Scenario: Setting the main event
- **WHEN** a superadmin turns "Main event" on for one of ten battles and creates them
- **THEN** that battle is its event's main event, and the other nine showed no switch while it was on

#### Scenario: Changing the main event
- **WHEN** a superadmin turns the switch off or removes that battle from the list
- **THEN** every battle shows the switch again

#### Scenario: Event already has one
- **WHEN** a superadmin picks an event whose main event is already on the site
- **THEN** the window names it and no battle shows the switch
