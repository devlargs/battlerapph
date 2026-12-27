## ADDED Requirements

### Requirement: Adding a missing emcee from the lineup
The "Add multiple" window SHALL show an "Add Emcee" button with the error of every pasted name that matches no emcee. The button SHALL create the emcee immediately, with the pasted name as the alias and not complete, whether or not the battles are saved later. Every battle in the list with that name SHALL then be matched to the new emcee. Only one emcee SHALL be created at a time. A name that fits several emcees SHALL say so and SHALL NOT offer the button.

#### Scenario: Emcee not in the database
- **WHEN** a superadmin pastes "NonExistentEmcee vs Loonie" and clicks "Add Emcee" under "NonExistentEmcee"
- **THEN** an emcee with the alias "NonExistentEmcee" exists, the error is gone and the spot holds that emcee

#### Scenario: Same new name in two battles
- **WHEN** two battles in the list have the same unmatched name and the superadmin adds it from one of them
- **THEN** one emcee is created and both battles are matched to it

#### Scenario: Emcee cannot be created
- **WHEN** creating the emcee is refused or the connection fails
- **THEN** the reason is shown, and the name stays unmatched with its button

#### Scenario: Added by mistake
- **WHEN** a superadmin adds an emcee and closes the window without creating the battles
- **THEN** the emcee stays until it is deleted on the Emcees page

#### Scenario: Name of several emcees
- **WHEN** a pasted name fits two emcees
- **THEN** the spot asks to pick one of them and has no "Add Emcee" button

## MODIFIED Requirements

### Requirement: Pasting a lineup
The "Add multiple" window SHALL turn pasted text into battles, one per line, with sides separated by "vs" and teammates by "/", "&", "," or "+". The format SHALL follow from the sides. Names SHALL be matched to emcees by alias, ignoring case, spaces and punctuation, then by other aliases. A name with no match, or more than one, SHALL be shown for the superadmin to pick the emcee. A line that is not a battle SHALL stay in the text box with a message.

#### Scenario: Names written differently
- **WHEN** a superadmin pastes "JOHNDELO vs SIRDEO"
- **THEN** a 1v1 battle is added with John Delo and SirDeo, named "John Delo vs SirDeo"

#### Scenario: Team battle
- **WHEN** a superadmin pastes "Shehyee / Smugglaz vs Loonie / Abra"
- **THEN** a 2v2 battle is added with two emcees on each side

#### Scenario: Unknown name
- **WHEN** a pasted name matches no emcee
- **THEN** the battle is added with that spot empty, showing the pasted name, and it cannot be saved until an emcee is picked or added

#### Scenario: Heading in the text
- **WHEN** the pasted text contains the line "Day One"
- **THEN** the battles are added and "Day One" stays in the text box with a message
