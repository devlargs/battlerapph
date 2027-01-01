# Spec Delta

## MODIFIED Requirements

### Requirement: Live battle changes
When an admin creates, edits or deletes a battle (details, participants, verses, judging, publish or completeness state), every other admin with the Battles page or the verse editor open SHALL see the change within a few seconds without reloading.

#### Scenario: Another admin edits a battle
- **WHEN** Admin A saves a battle's name while Admin B has the Battles list open with that battle on screen
- **THEN** Admin B's list shows the new name without a reload

#### Scenario: Another admin deletes a battle
- **WHEN** Admin A deletes a battle shown on Admin B's Battles list
- **THEN** the battle leaves Admin B's list

### Requirement: Editing presence
Admins SHALL see who else has a battle open: the battle's row in the Battles list SHALL show the usernames of other admins who have it open in the drawer or the verse editor, and the drawer and the verse editor SHALL show a notice naming them.

#### Scenario: Two admins open the same battle
- **WHEN** Admin A has a battle open in the verse editor and Admin B opens the same battle
- **THEN** Admin B sees a notice that Admin A is editing it, and Admin A sees that Admin B is

#### Scenario: Closing the battle
- **WHEN** Admin A closes the verse editor
- **THEN** Admin A's marker disappears from that battle's row for other admins
