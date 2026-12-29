## ADDED Requirements

### Requirement: Adding every missing emcee at once
While at least one name in the "Add multiple" window's list matches no emcee, the window SHALL show an "Add N new emcees" button beside the button that creates the battles, where N counts each such name once, ignoring case, spaces and punctuation. Clicking it SHALL ask for confirmation and name every emcee to be created. Confirming SHALL create each name as the "Add Emcee" button does, one at a time; cancelling SHALL create nothing. A name that fits several emcees SHALL NOT be counted. A name that cannot be created SHALL stay unmatched with its reason, and the others SHALL still be created. The button SHALL NOT be usable while battles are being created or an emcee is being added.

#### Scenario: Several new names
- **WHEN** a superadmin pastes "NewOne vs Loonie" and "NewTwo vs new one", clicks "Add 2 new emcees" and confirms
- **THEN** emcees "NewOne" and "NewTwo" exist, not complete, every spot holding those names is matched, and the button is gone

#### Scenario: Cancelled
- **WHEN** a superadmin clicks the button and cancels the confirmation
- **THEN** no emcee is created and the names stay unmatched

#### Scenario: One name refused
- **WHEN** one of three new names is refused
- **THEN** the other two are created, a message names the refused one with the reason, and the button offers to add 1 new emcee

#### Scenario: Nothing missing
- **WHEN** every name in the list matches an emcee or fits several
- **THEN** there is no button to add new emcees
