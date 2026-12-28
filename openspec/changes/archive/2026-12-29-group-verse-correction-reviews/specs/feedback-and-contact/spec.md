# Spec Delta

## ADDED Requirements

### Requirement: Line corrections listed per sender and battle
The admin feedback list SHALL show the line corrections one user sent for one battle, with the same status, as one row, dated by the newest, saying how many lines it holds. Corrections by different users, of different battles or with different statuses SHALL be on different rows, and so SHALL corrections whose sender's account no longer exists. Every other kind of feedback SHALL keep one row per item. Filters, sorting, page size and the total SHALL count these rows.

#### Scenario: Seven corrections by one user
- **WHEN** a user has seven pending line corrections of one battle
- **THEN** the Pending list shows one row for them that says 7 lines, and the total counts one

#### Scenario: Two users
- **WHEN** two users each have pending corrections of the same battle
- **THEN** the list shows one row for each user

#### Scenario: Mixed statuses
- **WHEN** a user has three pending and two approved corrections of one battle and the list shows All
- **THEN** there is a pending row with 3 lines and an approved row with 2 lines

### Requirement: Reviewing line corrections together
The view of pending line corrections SHALL let the admin set each one to approve, reject or later, with approve preselected where the correction can still be applied and later where it cannot, and SHALL offer to set all of them at once. One button, naming how many it approves and rejects, SHALL apply every decision in a single request. Corrections set to later SHALL stay pending.

#### Scenario: Approving everything
- **WHEN** an admin opens a row with seven applicable corrections and presses the button without changing a decision
- **THEN** all seven lines read their suggestions, their rhyme tags are gone, the seven are approved and the verse revision went up by one

#### Scenario: Mixed decisions
- **WHEN** an admin sets one of seven corrections to reject and one to later, and applies
- **THEN** five lines change, one correction is rejected, and one stays pending

#### Scenario: Only rejections
- **WHEN** an admin applies a review that only rejects
- **THEN** no line changes and the verse revision stays the same

### Requirement: A review is applied completely or not at all
The approved lines of a review SHALL be applied as one verse save, so the battle's verse revision goes up by one. Nothing SHALL change when an approved correction's line has changed, its author changed the suggestion after the admin loaded it, a decided correction is no longer pending, or the caller is not an admin. The admin SHALL then be told why, and the view SHALL show the corrections as they are now.

#### Scenario: One correction changed meanwhile
- **WHEN** the author withdraws or edits one of the corrections while the admin reads them, and the admin approves all
- **THEN** no line and no correction changes, the admin is told why, and the view shows the current corrections

### Requirement: Unchanged lines are collapsed in a review
A review of line corrections SHALL NOT show lines without a correction. Each run of them SHALL be one collapsed marker saying how many lines it holds, which the admin can expand and collapse.

#### Scenario: Several lines
- **WHEN** an admin opens a row holding corrections of lines 3 and 40 of a 60-line battle
- **THEN** lines 3 and 40 are shown as differences, and three markers say 2, 36 and 20 unchanged lines

#### Scenario: Expanding unchanged lines
- **WHEN** the admin expands the marker between lines 3 and 40
- **THEN** those 36 lines are shown on both sides, without another request

## MODIFIED Requirements

### Requirement: Viewing a line correction
For line corrections the admin view SHALL show the battle, who sent them, and every correction of the row in transcript order as a side-by-side difference: the line as it was when the correction was sent on one side, the suggested text on the other, with the changed words marked. Each SHALL give the line's timestamp, speaker and round, and SHALL say when the line is hidden, when approving removes its rhyme tags and how many annotations point at it. On a narrow screen the two sides MAY stack. Opening the view SHALL take one request, whatever the number of corrections.

#### Scenario: Viewing a line correction
- **WHEN** an admin opens a pending line correction
- **THEN** the current line and the suggested line are shown side by side with the difference highlighted

#### Scenario: Line changed since it was sent
- **WHEN** a pending correction's line no longer reads the text it was sent for, or no longer exists
- **THEN** the view says so, shows what the line reads now, and does not offer to approve that correction

### Requirement: Accepting feedback from the list
Every pending item in the admin feedback list SHALL offer Accept next to Reject and View. Accept SHALL ask for confirmation, saying what will change, and on confirmation SHALL do what approving that kind of feedback in the view does: apply every line correction of the row, replace the field of a battle, emcee, league or venue suggestion, store an avatar suggestion as the emcee's picture, or only mark a lineup, facts or battle history correction approved. For line corrections the confirmation SHALL list each line as it is and as suggested. Accept and Reject on a row of line corrections SHALL act on all of its corrections in one request. An item that is not pending SHALL NOT offer Accept. When the approval is refused (the line changed, or a linked picture cannot be downloaded) nothing SHALL change, the item SHALL stay pending and the admin SHALL be told why.

#### Scenario: Accepting a line correction from the list
- **WHEN** an admin presses Accept on a pending line correction whose line still reads the original text, and confirms
- **THEN** the line reads the suggestion on the site, the feedback is approved and its row shows approved in place

#### Scenario: Cancelling
- **WHEN** an admin presses Accept and cancels the confirmation
- **THEN** nothing changes and the item stays pending

#### Scenario: Line changed since it was sent
- **WHEN** an admin accepts a line correction after the line was edited
- **THEN** the line and the feedback are unchanged and the admin is told the line has changed

#### Scenario: Accepting a facts correction
- **WHEN** an admin accepts a pending event facts correction
- **THEN** the feedback is approved and nothing on the event changes

#### Scenario: Reviewed item
- **WHEN** an admin looks at an approved, rejected or withdrawn item in the list
- **THEN** it offers no Accept button

#### Scenario: Accepting a battle history correction
- **WHEN** an admin accepts a pending emcee battle history correction
- **THEN** the feedback is approved and nothing on the emcee or their battles changes

#### Scenario: Accepting several line corrections
- **WHEN** an admin presses Accept on a row holding seven line corrections and confirms
- **THEN** all seven lines read their suggestions, the battle's verse revision goes up by one and the row shows approved

#### Scenario: Rejecting several line corrections
- **WHEN** an admin presses Reject on a row holding seven line corrections and confirms
- **THEN** all seven are rejected and no line changes

### Requirement: Reviewing feedback in place
When an admin accepts, approves or rejects a feedback, from its row or from its view, the admin feedback list SHALL update only that row's status and actions, without fetching the list again or showing a loader. A row whose line corrections were only partly reviewed SHALL stay pending with the corrections still waiting. The row SHALL keep its place even when it no longer matches the status filter, until the list is next fetched. Moving to a later page SHALL NOT skip items that were not on the pages already seen in that pass.

#### Scenario: Rejecting on the Pending list
- **WHEN** an admin rejects an item on the list filtered by Pending
- **THEN** that row shows rejected in the same place, the other rows do not change and the list is not fetched again

#### Scenario: Approving from the view
- **WHEN** an admin opens an item with View and approves it
- **THEN** the view closes and that row shows approved in the same place

#### Scenario: Next page after reviewing
- **WHEN** an admin reviews 4 of the 10 items on page 1 of the Pending list and opens page 2
- **THEN** page 2 starts with the pending item that followed the last row of page 1

#### Scenario: Coming back to a page
- **WHEN** an admin returns to page 1 of the Pending list after reviewing items on it
- **THEN** the list is fetched again and shows only pending items

#### Scenario: Partly reviewed row
- **WHEN** an admin approves five of a row's seven line corrections and leaves two for later
- **THEN** the row stays in place as pending and holds two lines
