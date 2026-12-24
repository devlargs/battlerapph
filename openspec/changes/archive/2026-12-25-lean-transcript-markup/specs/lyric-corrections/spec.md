## MODIFIED Requirements

### Requirement: Correction control on every line
In watch mode and in the battle page transcript, every lyric line SHALL offer a "Suggest correction" control. The control SHALL appear on the line under the pointer, on the line holding keyboard focus, and on the line the visitor last tapped or selected; it SHALL be reachable from the keyboard by tabbing from a line's timestamp link (battle page) or line button (watch mode). It SHALL open a form that shows the line's timestamp and current text, and a field for the fix that starts out holding the current text.

#### Scenario: Opening the form in watch mode
- **WHEN** a visitor activates "Suggest correction" on the line at 1:05 in watch mode
- **THEN** a form opens showing "at 1:05", the current line and an editable copy of it

#### Scenario: Opening the form on the battle page
- **WHEN** a visitor activates "Suggest correction" on a line of the battle page transcript
- **THEN** the same form opens for that line, without seeking the video

#### Scenario: Suggesting a correction from the keyboard
- **WHEN** a keyboard user tabs to the timestamp of the line at 1:05 on the battle page and presses Tab again
- **THEN** focus lands on "Suggest correction" for the line at 1:05, and Enter opens its form

#### Scenario: Suggesting a correction on a touch screen
- **WHEN** a visitor on a phone taps the line at 1:05
- **THEN** "Suggest correction" shows on that line and can be tapped
