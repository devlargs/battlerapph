## ADDED Requirements

### Requirement: Line edits save automatically
The editor SHALL save by itself one second after the admin last changed a line's text, time, speaker or round in its row, and at once when the admin leaves the editor before that second is over. An automatic save SHALL store the same as the Save button: everything in the editor, including other unsaved edits. Other edits SHALL NOT start an automatic save. Saves of one editor SHALL run one after another, and edits made during a save SHALL be kept and saved after it.

#### Scenario: Typing stops
- **WHEN** an admin types in a line and then stops for one second
- **THEN** the verses are saved once, without clicking Save

#### Scenario: Still typing
- **WHEN** an admin keeps typing with less than one second between keys
- **THEN** nothing is saved until they stop

#### Scenario: Typing during a save
- **WHEN** an admin types in a line while a save is running
- **THEN** the typed text stays, and it is saved by a second save that is not refused

#### Scenario: Leaving right after typing
- **WHEN** an admin types in a line, leaves the editor within a second and opens it again
- **THEN** the typed text was saved and is shown

#### Scenario: Deleting lines only
- **WHEN** an admin deletes selected lines and changes nothing else
- **THEN** nothing is saved until the admin clicks Save or edits a line

### Requirement: Save status in the editor
The editor SHALL show whether it is saving, everything is saved, or there are unsaved changes. When an automatic save cannot be done, it SHALL keep the edits, say why next to the status without a pop-up, and try again after the next line edit. If it fails after the admin left the editor, a message SHALL say so.

#### Scenario: New line without text
- **WHEN** an admin edits one line while another line has no text yet
- **THEN** nothing is saved, and the status says that every line needs a speaker and text

#### Scenario: Verses changed elsewhere
- **WHEN** an automatic save is refused because the verses were saved somewhere else
- **THEN** the typed text stays in the editor and the status shows the "changed somewhere else" message

### Requirement: Lines keep their identity across saves
A line added in the editor SHALL keep one permanent identity through every later save, whatever lines are added or removed around it.

#### Scenario: Inserting above a new line
- **WHEN** an admin adds a line, it is saved, and a line is then inserted above it and saved
- **THEN** every line has its own identity and the first added line keeps the one it had
