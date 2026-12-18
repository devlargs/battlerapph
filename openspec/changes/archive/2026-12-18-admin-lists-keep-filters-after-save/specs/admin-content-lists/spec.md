# Spec Delta

## ADDED Requirements

### Requirement: Keeping list state after editing
Closing or saving a drawer or modal on an admin list page SHALL keep the list's search text, page, sort order and filters unchanged, and the list SHALL stay filtered by what the search box shows. Only "Clear Filters" SHALL reset them.

#### Scenario: Saving a searched battle
- **WHEN** an admin searches the battles list, opens a battle, edits it and saves
- **THEN** the search box still shows the search and the list is still filtered by it

#### Scenario: Closing a drawer without saving
- **WHEN** an admin searches the emcees list, opens an emcee and closes the drawer
- **THEN** the list is still filtered by the search shown in the box

#### Scenario: Closing a feedback
- **WHEN** an admin on page 2 of the feedback list, filtered by a status and searched, opens a feedback and closes it
- **THEN** the list stays on page 2 with the same status filter, sort order and search

#### Scenario: Clearing filters
- **WHEN** an admin clicks "Clear Filters"
- **THEN** the search box is emptied and the list is no longer filtered by it
