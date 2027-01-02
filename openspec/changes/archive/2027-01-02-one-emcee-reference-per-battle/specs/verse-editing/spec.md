## ADDED Requirements

### Requirement: One reference per emcee in a battle
The highlight reference form SHALL NOT add a reference to an emcee, or change one to an emcee, that another reference in the same battle's verses already points at. While such an emcee is picked, the form SHALL show an alert that the emcee was already referenced, with the line of the earlier reference, and its save button SHALL be disabled. Repeated references stored before this rule SHALL stay, SHALL NOT stop the verses from saving, and SHALL be deletable.

#### Scenario: Emcee already referenced
- **WHEN** line 1 references Loonie and an admin highlights text on line 2 and picks Loonie
- **THEN** the form says that this emcee was already referenced on line 1, and the reference cannot be added

#### Scenario: Another emcee
- **WHEN** the admin then picks an emcee that the battle does not reference yet
- **THEN** the alert is gone and the reference can be added

#### Scenario: Editing the only reference
- **WHEN** an admin opens the battle's only reference to an emcee
- **THEN** there is no alert and it can be saved

#### Scenario: Earlier reference deleted
- **WHEN** an admin deletes the battle's only reference to an emcee
- **THEN** that emcee can be referenced again

#### Scenario: Repeats from before
- **WHEN** a battle already has two references to one emcee and an admin edits a line
- **THEN** the verses save, with both references kept
