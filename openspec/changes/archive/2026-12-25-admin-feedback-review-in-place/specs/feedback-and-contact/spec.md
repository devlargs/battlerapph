## ADDED Requirements

### Requirement: Reviewing feedback in place
When an admin accepts, approves or rejects a feedback, from its row or from its view, the admin feedback list SHALL update only that row's status and actions, without fetching the list again or showing a loader. The row SHALL keep its place even when it no longer matches the status filter, until the list is next fetched. Moving to a later page SHALL NOT skip items that were not on the pages already seen in that pass.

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

## MODIFIED Requirements

### Requirement: Accepting feedback from the list
Every pending item in the admin feedback list SHALL offer Accept next to Reject and View. Accept SHALL ask for confirmation, saying what will change, and on confirmation SHALL do what approving that kind of feedback in the view does: apply a line correction, replace the field of a battle, emcee, league or venue suggestion, store an avatar suggestion as the emcee's picture, or only mark a lineup or facts correction approved. An item that is not pending SHALL NOT offer Accept. When the approval is refused (the line changed, or a linked picture cannot be downloaded) nothing SHALL change, the item SHALL stay pending and the admin SHALL be told why.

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
