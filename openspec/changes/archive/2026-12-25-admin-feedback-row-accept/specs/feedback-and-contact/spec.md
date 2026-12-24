## ADDED Requirements

### Requirement: Accepting feedback from the list
Every pending item in the admin feedback list SHALL offer Accept next to Reject and View. Accept SHALL ask for confirmation, saying what will change, and on confirmation SHALL do what approving that kind of feedback in the view does: apply a line correction, replace the field of a battle, emcee, league or venue suggestion, store an avatar suggestion as the emcee's picture, or only mark a lineup or facts correction approved. An item that is not pending SHALL NOT offer Accept. When the approval is refused (the line changed, or a linked picture cannot be downloaded) nothing SHALL change, the item SHALL stay pending and the admin SHALL be told why.

#### Scenario: Accepting a line correction from the list
- **WHEN** an admin presses Accept on a pending line correction whose line still reads the original text, and confirms
- **THEN** the line reads the suggestion on the site, the feedback is approved and it leaves the Pending list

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
