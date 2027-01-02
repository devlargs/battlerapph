## MODIFIED Requirements

### Requirement: Marking verses complete
Admins SHALL be able to mark a battle's verses complete or incomplete in the verse editor, after confirmation. The button SHALL say which of the two it does. Marking SHALL NOT save, drop or block unsaved edits of the verses.

#### Scenario: Mark complete
- **WHEN** an admin clicks "Mark verses complete" in the verse editor and confirms
- **THEN** the battle is listed as complete, and the button says "Mark verses incomplete"

#### Scenario: Cancelling
- **WHEN** an admin clicks "Mark verses complete" and cancels
- **THEN** nothing changes

#### Scenario: Unsaved edits
- **WHEN** an admin with unsaved edits marks the verses complete
- **THEN** the edits are still in the editor and can be saved
