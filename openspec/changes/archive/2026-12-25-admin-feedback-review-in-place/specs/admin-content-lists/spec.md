## MODIFIED Requirements

### Requirement: Refreshing a list after an edit
Saving an edit SHALL update the edited row in the list on screen from the saved record without fetching the list again, unless the edit changes the searched field while searching, the column the list is sorted by, or a field the list is filtered by; then the list SHALL be fetched again. Reviewing a feedback is the exception: its row SHALL be updated in place even when the list is filtered or sorted by status. Other cached lists of that entity SHALL be fetched again when next shown.

#### Scenario: Editing a field the list does not depend on
- **WHEN** an admin edits an emcee's Instagram link on an unsearched, unsorted, unfiltered emcees list and saves
- **THEN** the row shows the new link and the list is not fetched again

#### Scenario: Editing the searched field
- **WHEN** an admin searching emcees by alias renames an emcee and saves
- **THEN** the list is fetched again, so a renamed emcee that no longer matches the search drops out

#### Scenario: Editing a filtered field
- **WHEN** an admin viewing only complete emcees marks one incomplete and saves
- **THEN** the list is fetched again and the emcee leaves it

#### Scenario: Reviewing a feedback
- **WHEN** an admin viewing only pending feedback accepts or rejects an item
- **THEN** its row shows the new status and the list is not fetched again

#### Scenario: Another page after an edit
- **WHEN** an admin edits a record on page 1 and then opens page 2
- **THEN** page 2 is fetched fresh rather than shown from an older cached copy

#### Scenario: Creating or deleting
- **WHEN** an admin creates or deletes a record
- **THEN** the list is fetched again
