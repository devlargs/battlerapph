# admin-content-lists Specification

## Purpose
Defines the behaviour shared by the admin console's list pages and edit drawers: search, sorting, paging, saving, deleting, errors and refreshing the public site.

## Requirements

### Requirement: Searching lists
Each list SHALL have a search box that filters, case-insensitively by "contains", on the list's main name field 200 ms after typing stops, and returns to page 1.

#### Scenario: Searching emcees
- **WHEN** an admin types part of an alias
- **THEN** emcees whose alias contains it are listed from page 1

### Requirement: Ordering lists
Lists SHALL be ordered by the chosen column; with none chosen, by the searched column ascending while searching, otherwise newest first. Clicking a sortable header SHALL flip the direction and return to page 1.

#### Scenario: Default order
- **WHEN** an admin opens a list without searching or sorting
- **THEN** the newest records are first

### Requirement: Paging lists
Lists SHALL offer 5, 10, 25, 50 or 100 rows per page and show "No Data" with a list-specific message when nothing matches.

#### Scenario: Larger pages
- **WHEN** an admin picks 50 rows per page
- **THEN** up to 50 records are shown per page

### Requirement: Saving records
Saving a new record SHALL confirm "<Entity> created successfully"; saving an edit SHALL confirm "<Entity> updated successfully"; saving an edit with no changes SHALL say "No changes detected" and save nothing.

#### Scenario: Unchanged edit
- **WHEN** an admin saves an edit form without changing anything
- **THEN** "No changes detected" is shown and nothing is saved

### Requirement: Deleting records
Delete SHALL ask "Are you sure you want to delete this <Name>? This action is destructive and irreversible." and confirm "<Name> deleted successfully". A delete the database refuses SHALL say the record no longer exists or you do not have permission.

#### Scenario: Admin without delete rights
- **WHEN** an admin who is not a superadmin confirms deleting an emcee
- **THEN** a message says it could not be deleted because it no longer exists or they lack permission

### Requirement: Readable errors
Failed saves SHALL show a single error message in plain words, for example "A battle with that name already exists.", "<value> already exists.", "This record is still used elsewhere…", "You do not have permission to do that." or "Your session has expired. Please sign in again."

#### Scenario: Duplicate name
- **WHEN** an admin saves a reppin with an existing name
- **THEN** the message says that name already exists

### Requirement: Picture input
Picture fields SHALL accept a link (default), a browsed file or a pasted image. Browsed and pasted pictures SHALL be uploaded at once, converted to webp (GIFs kept) with the longest side at most 2000 px; a link SHALL be downloaded when the form is saved.

#### Scenario: Link from a site that blocks downloads
- **WHEN** an admin saves with a picture link the browser cannot download
- **THEN** the save stops with a message to save the picture and use "Browse File" instead

### Requirement: Refreshing the public site
After saving or deleting emcees, leagues, locations, events and battles, and after publishing verses, the console SHALL ask the public site to refresh the affected pages, when a refresh address is configured; failures SHALL be ignored.

#### Scenario: Refresh not configured
- **WHEN** no refresh address is configured and an admin saves a battle
- **THEN** the save succeeds without contacting the public site
