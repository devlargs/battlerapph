## ADDED Requirements

### Requirement: Adding multiple battles
The Battles page SHALL offer only superadmins an "Add multiple" button that opens a window for creating several battles of one required event, picked once. Each battle SHALL take a format (default 1 on 1), its emcees, a winning side or Promo, a name that follows the lineup until edited, and an optional YouTube link; a battle without a link SHALL be saved as having no video yet. Every battle rule SHALL apply as in the battle form.

#### Scenario: Superadmin adds a card
- **WHEN** a superadmin picks an event, adds nine 1v1 battles, picks each winner and saves
- **THEN** nine battles exist under that event with those emcees and winners, none complete, and the window closes

#### Scenario: Admin
- **WHEN** an admin who is not a superadmin opens the Battles page
- **THEN** there is no "Add multiple" button, and Add still works

#### Scenario: Something missing
- **WHEN** a superadmin saves while the event, an emcee or a winner is missing, a link is unreadable, an emcee repeats within a battle or two battles have the same name
- **THEN** nothing is saved and each problem is shown where it is

#### Scenario: One battle fails
- **WHEN** one of several battles is refused, for example because its name is taken
- **THEN** the others are saved and leave the window, and that battle stays with the reason and can be saved again

#### Scenario: Promo battle
- **WHEN** a superadmin picks Promo instead of a winning side
- **THEN** that battle is saved as promo with no winner

### Requirement: Unsaved battles are kept
The "Add multiple" window SHALL keep the event and the battles being prepared when it is closed or another page is opened, until they are saved, removed or the console is reloaded.

#### Scenario: Closing the window
- **WHEN** a superadmin closes the window with battles in it and opens it again
- **THEN** the event and the battles are still there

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
- **THEN** the battle is added with that spot empty, showing the pasted name, and it cannot be saved until an emcee is picked

#### Scenario: Heading in the text
- **WHEN** the pasted text contains the line "Day One"
- **THEN** the battles are added and "Day One" stays in the text box with a message
