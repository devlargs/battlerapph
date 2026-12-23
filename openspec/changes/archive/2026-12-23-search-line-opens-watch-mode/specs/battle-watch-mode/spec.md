## ADDED Requirements

### Requirement: Start time lands on its line
When watch mode opens with a start time `t` in synced view, the lyrics SHALL scroll to the line spoken at `t` and highlight it once the lyrics are shown, without waiting for the video to play. This happens once per visit; afterwards the usual follow-playback rules apply.

#### Scenario: Opening watch mode from a line link
- **WHEN** a visitor opens `/battles/<id>/watch?t=754` and the line at 12:34 is far down the transcript
- **THEN** the lyrics are scrolled so that line is in view and highlighted, while the video is still paused

#### Scenario: Opening watch mode without a start time
- **WHEN** a visitor opens `/battles/<id>/watch` with no `t`
- **THEN** the lyrics start at the top as before
