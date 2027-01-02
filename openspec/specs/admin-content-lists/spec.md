# admin-content-lists Specification

## Purpose
Defines the behaviour shared by the admin console's list pages and edit drawers: search, sorting, paging, saving, deleting and errors.

## Requirements

### Requirement: Searching lists
Each list SHALL have a search box that filters, case-insensitively by "contains", on the list's main name field 200 ms after typing stops, and returns to page 1.

#### Scenario: Searching emcees
- **WHEN** an admin types part of an alias
- **THEN** emcees whose alias contains it are listed from page 1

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

### Requirement: Ordering lists
Lists SHALL be ordered by the chosen column; with none chosen, by the searched column ascending while searching, otherwise newest first, unless the page's own specification names another default order. Clicking a sortable header SHALL flip the direction and return to page 1.

#### Scenario: Default order
- **WHEN** an admin opens a list without searching or sorting, and the page names no default order of its own
- **THEN** the newest records are first

#### Scenario: Page with its own default order
- **WHEN** an admin opens the Battles page without searching or sorting
- **THEN** the most recently updated battles are first

### Requirement: Paging lists
Lists SHALL offer 5, 10, 25, 50 or 100 rows per page and show "No Data" with a list-specific message when nothing matches. Below the page numbers, each list SHALL show "Total Results: X", where X is the number of records matching the current search and filters across all pages.

#### Scenario: Larger pages
- **WHEN** an admin picks 50 rows per page
- **THEN** up to 50 records are shown per page

#### Scenario: Total of a filtered list
- **WHEN** an admin filters the emcees list so that 213 emcees match, shown 10 per page
- **THEN** "Total Results: 213" is shown below the page numbers

#### Scenario: Total follows the search
- **WHEN** an admin types a search that narrows the matches from 213 to 4
- **THEN** the line changes to "Total Results: 4"

#### Scenario: Nothing matches
- **WHEN** a search matches no records
- **THEN** "Total Results: 0" is shown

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
Picture fields SHALL accept a link (default), a browsed file or a pasted image. Browsed and pasted pictures SHALL be uploaded at once, converted to webp (GIFs kept) with the longest side at most 2000 px; a link SHALL be downloaded when the form is saved. An uploaded file's name SHALL start with the slug of the record's name (an emcee's or founder's alias) as it stands in the form and SHALL carry the picture's width and height. While the name is empty, browsing or pasting a picture SHALL upload nothing and ask for the name first.

#### Scenario: Link from a site that blocks downloads
- **WHEN** an admin saves with a picture link the browser cannot download
- **THEN** the save stops with a message to save the picture and use "Browse File" instead

#### Scenario: Pasted poster
- **WHEN** an admin types "Unibersikulo 9" as the event's name and pastes a 452 by 679 poster
- **THEN** the stored file's name starts with `unibersikulo-9-` and contains `--w=452--h=679`

#### Scenario: No name yet
- **WHEN** an admin pastes a picture into a new event that has no name
- **THEN** nothing is uploaded and a message asks for the name first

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

### Requirement: Pickers load selected names before showing them
An admin search picker (emcees, judges) that opens with values already selected SHALL show a loading state until the names of those values have loaded, and SHALL never show a selected value's raw id.

#### Scenario: Opening a battle to update it
- **WHEN** an admin opens an existing battle in the edit drawer
- **THEN** the emcee picker shows a loading indicator and no `emc_…` ids, then shows the emcees' names once they load

#### Scenario: Names already known
- **WHEN** every selected value's name is already known (for example, picked from search results)
- **THEN** the picker shows the names right away with no loading state

#### Scenario: Name lookup fails
- **WHEN** loading a selected value's name fails
- **THEN** the picker leaves the loading state so the admin can still change the selection

### Requirement: Advanced filters panel
A list page with filters or orderings beyond All/Complete/Incomplete SHALL offer them in one "Advanced filters" panel, opened from a button in the page header, and SHALL NOT show them as separate controls in the header. Every on/off toggle in the panel SHALL be the same kind of switch with a label and a short description. Options of one field that can be combined MAY be offered as one labelled dropdown where several can be picked, and options of one field that exclude each other as one where a single option can be picked and cleared. The button SHALL show the number of filters in use, counting each toggle that is on and each dropdown with at least one option picked as one, and SHALL show no number when none is in use. Changing a toggle or dropdown SHALL apply at once, keep the panel open and return the list to page 1. A list page with no such filters SHALL NOT show the button.

#### Scenario: Battles page
- **WHEN** an admin opens the Battles page
- **THEN** "No winner yet" is not in the header row, and clicking "Advanced filters" shows it as a switch

#### Scenario: Count of active toggles
- **WHEN** an admin turns on "Most battles" and "No picture" on the Emcees page and closes the panel
- **THEN** the button reads "Advanced filters" with the number 2

#### Scenario: Clearing filters
- **WHEN** an admin clicks "Clear Filters" with toggles on and dropdown options picked
- **THEN** every toggle turns off, every dropdown is empty and the button shows no number

#### Scenario: Page without toggles
- **WHEN** an admin opens the Leagues page
- **THEN** no "Advanced filters" button is shown

#### Scenario: Count of a dropdown
- **WHEN** an admin picks two options in one dropdown and turns on one toggle
- **THEN** the button shows the number 2

#### Scenario: Options that exclude each other
- **WHEN** an admin with "Has video" picked in the Video dropdown of the Battles page picks "No video yet"
- **THEN** "No video yet" replaces "Has video", the panel stays open and the button counts the dropdown once

### Requirement: Resizable table columns
Every table in the admin console SHALL let an admin change the width of each column by dragging a handle on the right edge of its header. Resizing one column SHALL leave the other columns' widths unchanged, and the table SHALL scroll sideways when the columns no longer fit. A column SHALL NOT become narrower than 48 px. The handle SHALL be reachable with the keyboard, where the Left and Right arrow keys narrow and widen the column, and SHALL have a name that says which column it resizes. Double-clicking a handle SHALL return the whole table to automatic widths. Widths SHALL be remembered per table in the browser, and SHALL stay as set while the admin pages, sorts, searches or reloads. Until an admin resizes a column, a table SHALL size its columns automatically.

#### Scenario: Widening a column
- **WHEN** an admin drags the handle of the "Short Description" column on the Emcees page 120 px to the right
- **THEN** that column is 120 px wider and every other column keeps its width

#### Scenario: Widths survive a reload
- **WHEN** an admin resizes a column on the Battles page and reloads the page
- **THEN** the column has the width the admin set

#### Scenario: Each table keeps its own widths
- **WHEN** an admin resizes a column on the Emcees page and opens the Leagues page
- **THEN** the Leagues table still sizes its columns automatically

#### Scenario: Resetting
- **WHEN** an admin double-clicks a column handle on a resized table
- **THEN** the table returns to automatic widths and stays that way after a reload

#### Scenario: Keyboard
- **WHEN** an admin focuses the handle named "Resize Alias column" and presses the Right arrow key
- **THEN** the Alias column becomes wider

#### Scenario: Narrowest width
- **WHEN** an admin drags a handle far to the left
- **THEN** the column stops at 48 px

#### Scenario: Sorting is not triggered
- **WHEN** an admin drags the handle of a sortable column
- **THEN** the list's sort order does not change

### Requirement: Choosing visible table columns
Every table in the admin console SHALL have a "Columns" button that opens a panel with a checkbox per column. Changing one SHALL hide or show that column at once and keep the panel open. The button SHALL show how many columns are hidden, if any. "Show all columns" SHALL show every column again. The last visible column SHALL NOT be hideable. Hiding a column SHALL NOT change the list's search, filters or sort order.

#### Scenario: Hiding a column
- **WHEN** an admin opens "Columns" on the Battles page and unticks "Youtube Likes"
- **THEN** the Youtube Likes header and its cells disappear, the panel stays open and the button shows the number 1

#### Scenario: Showing everything again
- **WHEN** an admin with three hidden columns clicks "Show all columns"
- **THEN** all columns are shown in their original order and the button shows no number

#### Scenario: Last visible column
- **WHEN** only one column is still visible
- **THEN** its checkbox is disabled

### Requirement: Remembering visible table columns
The columns an admin hides SHALL be remembered per table in the browser's local storage, and SHALL stay hidden while the admin pages, sorts, searches, opens another admin page or reloads. Until an admin hides a column, a table SHALL show all of its columns. Hiding a column SHALL NOT discard column widths the admin has set.

#### Scenario: Choice survives navigation and reload
- **WHEN** an admin hides a column on the Battles page, opens the Emcees page, returns to the Battles page and reloads
- **THEN** the column is still hidden

#### Scenario: Each table keeps its own choice
- **WHEN** an admin hides "Image" on the Battles page and opens the Events page
- **THEN** the Events table still shows its Image column

#### Scenario: Hiding a column of a resized table
- **WHEN** an admin has resized the columns of a table, hides one and shows it again
- **THEN** every column has the width it had before

### Requirement: Uniform list toolbar
All controls in the toolbar above an admin list (filters, "Advanced filters", "Clear Filters", rows per page, search, "Columns" and the add buttons) SHALL have the same height and be vertically centred on one line, including while a control shows a count. When the window is too narrow for one line, the controls SHALL wrap instead of overflowing the page.

#### Scenario: Battles toolbar with a hidden column
- **WHEN** a superadmin opens the Battles page with one column hidden
- **THEN** "Columns" with its count is as high as the search box, "Advanced filters", "Add multiple" and "Add", and lines up with them

#### Scenario: Clearing filters is available
- **WHEN** an admin turns on a filter and "Clear Filters" appears
- **THEN** it is as high as the controls next to it

### Requirement: Event pictures in the event picker
The admin's event picker SHALL show a small picture of each event beside its name in the list, and the picked event's picture inside the field, except in "Add multiple battles", which shows the whole poster instead. Pictures in the list SHALL load only as they come into view. An event with no picture, or whose picture cannot be loaded, SHALL still be listed and selectable.

#### Scenario: Picked event has a poster
- **WHEN** an admin picks an event that has a poster in the battle form
- **THEN** the field shows a small picture of the poster beside the event's name

#### Scenario: Event with no picture
- **WHEN** an admin picks an event that has no picture
- **THEN** the event's name is shown in the field with no picture and no preview

### Requirement: Event picture preview in the event picker
Hovering a picture in the event picker SHALL show a large, uncropped preview of it, and so SHALL moving keyboard focus to the picture in the field. The preview SHALL close when the pointer or focus leaves, and SHALL NOT change the selection or block clicks.

#### Scenario: Checking the picked event
- **WHEN** an admin hovers the picture of the picked event in the battle form
- **THEN** a large preview of the poster appears, and it closes when the pointer leaves

#### Scenario: Checking an event before picking it
- **WHEN** an admin opens the event picker and hovers the picture beside an event's name
- **THEN** a large preview of that event's poster appears and the selection does not change

### Requirement: Event poster in Add multiple battles
"Add multiple battles" SHALL show the picked event's whole picture, uncropped, without hovering, and keep it on screen beside the lineup while there is room, or between the event field and the lineup on a narrow screen. An event with no picture, or whose picture cannot be loaded, SHALL leave no empty space.

#### Scenario: Picking an event with a poster
- **WHEN** an admin picks an event that has a poster in "Add multiple battles"
- **THEN** the whole poster appears beside the lineup and stays while the lineup is typed

#### Scenario: Picking another event
- **WHEN** the admin then picks a different event
- **THEN** the poster of the new event replaces the old one

#### Scenario: Event without a poster
- **WHEN** an admin picks an event that has no picture, or whose picture cannot be loaded
- **THEN** no poster is shown and the fields use the full width of the window

### Requirement: Adding battles from an event row
Each row of the admin Events list SHALL offer superadmins an "Add battles" action that opens the same "Add multiple battles" window as the Battles page, with that row's event already picked. The window SHALL keep the list it already holds, and the event MAY still be changed in it. Other admins SHALL NOT see the action.

#### Scenario: Opening from a row
- **WHEN** a superadmin clicks "Add battles" on an event's row
- **THEN** "Add multiple battles" opens with that event picked and its poster shown

#### Scenario: List already started
- **WHEN** the window already holds battles prepared earlier and a superadmin opens it from another event's row
- **THEN** those battles stay in the list and the row's event is the picked event

#### Scenario: Not a superadmin
- **WHEN** an admin who is not a superadmin views the Events list
- **THEN** no row shows "Add battles"

### Requirement: Exact YouTube views in admin tables
Every admin table that shows a battle's YouTube views in short form SHALL show the exact stored count, with commas between thousands, in a tooltip while the value is hovered or touched. The table itself SHALL keep showing the short form. A battle with no recorded views SHALL show 0 in both.

#### Scenario: Hovering views on the Battles page
- **WHEN** an admin hovers "4.3m" in the Youtube Views column of a battle with 4321321 views
- **THEN** a tooltip shows "4,321,321" and the cell still shows "4.3m"

#### Scenario: Hovering views of another battle
- **WHEN** an admin hovers "1.2m" in the Youtube Views column of the Battles page, on a battle with 1234567 views
- **THEN** a tooltip shows "1,234,567"

#### Scenario: No recorded views
- **WHEN** an admin hovers the views of a battle with no recorded views
- **THEN** the tooltip shows "0"
