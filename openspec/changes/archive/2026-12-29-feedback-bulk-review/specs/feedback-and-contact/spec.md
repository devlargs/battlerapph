# Spec Delta

## ADDED Requirements

### Requirement: Picking feedback for a bulk review
Every pending row of the admin feedback list SHALL have a checkbox, and the header SHALL have one that picks or clears every pending row on the page. Rows that are not pending SHALL NOT be pickable. With at least one row picked, the list SHALL say how many are picked and offer Accept, Reject and Clear. Changing page, status filter, sort or page size SHALL clear the selection.

#### Scenario: Picking every pending row
- **WHEN** an admin ticks the header checkbox on a page with 8 pending and 2 approved rows
- **THEN** the 8 pending rows are picked and the list offers to accept or reject 8

#### Scenario: Reviewed row
- **WHEN** an admin looks at an approved, rejected or withdrawn row
- **THEN** its checkbox cannot be ticked

#### Scenario: Changing page
- **WHEN** an admin picks rows and opens page 2
- **THEN** nothing is picked

### Requirement: One review before a bulk action
Bulk Accept and bulk Reject SHALL first open one review listing every picked row with what it is about, what was suggested (each line as it is and as suggested for line corrections) and what the action does to it, including any venue a venue correction would set. Nothing SHALL change until the admin confirms; cancelling SHALL change nothing and keep the selection.

#### Scenario: Cancelling the review
- **WHEN** an admin picks 10 rows, presses Accept and cancels the review
- **THEN** nothing changes and the 10 rows stay picked

#### Scenario: Reading before accepting
- **WHEN** an admin picks an avatar suggestion and an event date correction and presses Accept
- **THEN** the review shows both, saying the picture replaces the emcee's picture and the event's date becomes the suggested date

### Requirement: Applying a bulk review
On confirming, bulk Reject SHALL reject every picked row, all its corrections included, in one request. Bulk Accept SHALL do for each picked row what Accept on that row does, marking every item that only needs approval in one request and every battle's line corrections in one request. Reviewed rows SHALL update in place as single reviews do.

#### Scenario: Rejecting a page
- **WHEN** an admin picks 10 pending rows, presses Reject and confirms
- **THEN** all 10 show rejected in place, after one request

#### Scenario: Accepting facts corrections together
- **WHEN** an admin bulk-accepts 6 facts corrections that change no record
- **THEN** all 6 are approved in one request

### Requirement: Bulk review refusals are per row
Each picked row SHALL succeed or be refused on its own: a refused row stays pending and picked, the others are applied, and the admin SHALL be told how many were applied and which were refused, and why.

#### Scenario: One refused row
- **WHEN** an admin bulk-accepts 5 rows and one is a line correction whose line was edited since
- **THEN** 4 rows show approved, the line correction stays pending and picked, and the admin is told it was refused because the line changed

#### Scenario: Item no longer pending
- **WHEN** a picked item was withdrawn by its author before the admin confirms a bulk reject
- **THEN** it stays withdrawn, the other rows are rejected and the admin is told one was skipped
