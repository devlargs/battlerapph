# Spec Delta

## MODIFIED Requirements

### Requirement: Keeping list state after editing
Closing or saving a drawer or modal on an admin list page SHALL keep the list's search text, page, sort order and filters unchanged, and the list SHALL stay filtered by what the search box shows. Only "Clear Filters" SHALL reset them. Creating a new record SHALL return the list to page 1 so the new record can be seen.

#### Scenario: Saving a searched battle
- **WHEN** an admin searches the battles list, opens a battle, edits it and saves
- **THEN** the search box still shows the search and the list is still filtered by it

#### Scenario: Saving an edit on a later page
- **WHEN** an admin on page 3 of the emcees list edits an emcee and saves
- **THEN** the list stays on page 3

#### Scenario: Closing a drawer without saving
- **WHEN** an admin searches the emcees list, opens an emcee and closes the drawer
- **THEN** the list is still filtered by the search shown in the box

#### Scenario: Closing a feedback
- **WHEN** an admin on page 2 of the feedback list, filtered by a status and searched, opens a feedback and closes it
- **THEN** the list stays on page 2 with the same status filter, sort order and search

#### Scenario: Clearing filters
- **WHEN** an admin clicks "Clear Filters"
- **THEN** the search box is emptied and the list is no longer filtered by it

## ADDED Requirements

### Requirement: Refreshing a list after an edit
Saving an edit SHALL update the edited row in the list on screen from the saved record without fetching the list again, unless the edit changes the searched field while searching, the column the list is sorted by, or a field the list is filtered by; then the list SHALL be fetched again. Other cached lists of that entity SHALL be fetched again when next shown.

#### Scenario: Editing a field the list does not depend on
- **WHEN** an admin edits an emcee's Instagram link on an unsearched, unsorted, unfiltered emcees list and saves
- **THEN** the row shows the new link and the list is not fetched again

#### Scenario: Editing the searched field
- **WHEN** an admin searching emcees by alias renames an emcee and saves
- **THEN** the list is fetched again, so a renamed emcee that no longer matches the search drops out

#### Scenario: Editing a filtered field
- **WHEN** an admin viewing only complete emcees marks one incomplete and saves
- **THEN** the list is fetched again and the emcee leaves it

#### Scenario: Another page after an edit
- **WHEN** an admin edits a record on page 1 and then opens page 2
- **THEN** page 2 is fetched fresh rather than shown from an older cached copy

#### Scenario: Creating or deleting
- **WHEN** an admin creates or deletes a record
- **THEN** the list is fetched again
