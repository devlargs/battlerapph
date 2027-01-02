## MODIFIED Requirements

### Requirement: Reference rules
Each reference SHALL use an allowed kind for its scope (line, verse group or highlight) and point at targets that exist: a line, a verse group, an emcee, league, battle or event, a line in another battle, or an external label and URL. While a reference is not filled in, saving SHALL fail with a message that names its line or verse group, the reference and what is missing, and says how many other references are unfinished.

#### Scenario: Line reference without a target line
- **WHEN** a line reference on line 12 names a target battle but no target line, and the admin saves
- **THEN** nothing is saved and the message names line 12 and says that the target line is missing

#### Scenario: Highlight without an emcee
- **WHEN** an emcee highlight on line 3 has no emcee and the admin saves
- **THEN** the message names line 3 and says that the emcee is missing, and does not mention a target battle

## ADDED Requirements

### Requirement: Going to what stops a save
When a line or a reference stops a save made with the Save button, the editor SHALL scroll to its line, opening the line's tab and expanding a collapsed speaker when needed. For a line or verse group reference it SHALL also open the window where the reference is edited. When an automatic save is stopped, the editor SHALL NOT move; a button next to the save status SHALL go there instead. Once the problem is fixed, the status SHALL no longer show it.

#### Scenario: Saving with an unfinished line reference
- **WHEN** an admin clicks Save while a line far down the list has a reference without a target line
- **THEN** the list scrolls to that line and its references window opens with the target line field marked

#### Scenario: Unfinished reference in a hidden line
- **WHEN** the unfinished reference is on a hidden line and the admin clicks Save in the Lyrics tab
- **THEN** the Hidden lyrics tab opens at that line

#### Scenario: Automatic save stopped
- **WHEN** an admin types in a line while another line has an unfinished reference
- **THEN** the list stays where it is, and the status names the other line with a button that goes to it

#### Scenario: Line without text
- **WHEN** an admin clicks Save while line 3 has no text
- **THEN** the message names line 3 and the list scrolls to it

### Requirement: Unfinished references are marked
A line or verse group with a reference that is not filled in SHALL be marked red, and the reference's chip SHALL say what is missing. Where a saved or listed reference is edited, each empty field SHALL say that it has to be filled in.

#### Scenario: Chip of an unfinished reference
- **WHEN** an admin adds a line reference and closes the window without picking a battle
- **THEN** the line is marked red and its chip says that the target battle and target line are missing

#### Scenario: Filled in
- **WHEN** the admin then picks a target battle and a target line
- **THEN** the red mark is gone

### Requirement: Highlight references are added complete
The highlight reference form SHALL NOT add or save a reference that is not filled in. Its save button SHALL be disabled, and the form SHALL say what is missing.

#### Scenario: No emcee picked
- **WHEN** an admin highlights text and picks no emcee
- **THEN** the form says that the emcee is missing and the reference cannot be added
