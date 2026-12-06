# Spec Delta

## MODIFIED Requirements

### Requirement: Saving is all-or-nothing
Saving lines with their groups, rhyme tags and references SHALL replace them together in one step; a part left out SHALL stay unchanged and an empty list SHALL clear it. A save SHALL carry the verses version it was based on, and SHALL be rejected without changing anything when the battle's verses were saved since then, with the message "These verses were changed somewhere else since you opened them. Reload to get the latest version."

#### Scenario: Rhyme tags omitted
- **WHEN** lines are saved without sending rhyme tags
- **THEN** the battle's rhyme tags stay as they were

#### Scenario: Stale save rejected
- **WHEN** an admin saves verses based on a version that another save has since replaced
- **THEN** nothing is saved and the "changed somewhere else" message is shown

#### Scenario: Consecutive saves from the same editor
- **WHEN** an admin saves in the editor and then edits and saves again without leaving
- **THEN** both saves succeed

## ADDED Requirements

### Requirement: Editor never restores outdated edits
Unsaved edits kept from an earlier visit SHALL be restored only while the battle's saved verses have not changed since those edits began; otherwise reopening the editor SHALL discard them and show the saved version. Opening the editor without editing SHALL keep nothing.

#### Scenario: Unsaved edits restored
- **WHEN** an admin edits lines, leaves the editor without saving, and comes back with no other save in between
- **THEN** the unsaved edits are shown

#### Scenario: Outside change wins over unsaved edits
- **WHEN** an admin edits lines, leaves without saving, the battle's verses are saved elsewhere, and the admin reopens the editor
- **THEN** the editor shows the newly saved verses

#### Scenario: Opening without editing keeps nothing
- **WHEN** an admin opens the editor and leaves without editing, then the verses are saved elsewhere
- **THEN** reopening the editor shows the newly saved verses
