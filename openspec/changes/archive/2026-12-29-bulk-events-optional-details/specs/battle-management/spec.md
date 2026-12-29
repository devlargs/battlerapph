## ADDED Requirements

### Requirement: Event playlist prefilled
When "Add from video playlist" is on in the "Add multiple" battles window and the playlist field is empty, the field SHALL be filled in with the picked event's video playlist, if it has one. Nothing SHALL be read until the superadmin asks for the battles.

#### Scenario: Event with a playlist
- **WHEN** a superadmin picks an event whose playlist is "https://www.youtube.com/playlist?list=PL123" and turns on "Add from video playlist"
- **THEN** the playlist field holds that link and the list does not change

#### Scenario: Event picked after the switch
- **WHEN** the switch is on with an empty field and a superadmin then picks an event with a playlist
- **THEN** the field holds that event's playlist

#### Scenario: Link already typed
- **WHEN** the field already holds a link and the event has another playlist
- **THEN** the typed link stays

#### Scenario: Event without a playlist
- **WHEN** the picked event has no playlist
- **THEN** the field stays empty
