## MODIFIED Requirements

### Requirement: Feedback on the settings page
For a signed-in user, `/account/settings` SHALL show a "Your feedback" section listing their feedback with its status (Pending, Approved, Rejected, Withdrawn), filters for All, Pending, Approved, Rejected and Withdrawn, and a Withdraw control on pending items that asks for confirmation first. The list SHALL show 20 items per page; when there is more than one page it SHALL show the number of items, Prev and Next controls and the current page out of the total. Changing the filter SHALL return to page 1. Signed-out visitors SHALL NOT see the section.

#### Scenario: Seeing a rejected correction
- **WHEN** an admin rejected a user's line correction and the user opens their settings
- **THEN** that correction is listed as Rejected with the battle it was for

#### Scenario: Withdrawing from settings
- **WHEN** a user presses Withdraw on a pending item and confirms
- **THEN** the item shows as Withdrawn and no longer offers Withdraw

#### Scenario: No feedback yet
- **WHEN** a signed-in user who never sent feedback opens their settings
- **THEN** the section says they have not sent any corrections yet and how to send one

#### Scenario: Paging through a long history
- **WHEN** a user with 45 feedback items opens their settings and presses Next
- **THEN** they see items 21 to 40, the bar reads page 2 of 3, and both Prev and Next are available

#### Scenario: One page only
- **WHEN** a user has 20 or fewer items under the current filter
- **THEN** no pagination bar is shown

#### Scenario: Filter resets the page
- **WHEN** a user on page 3 picks the Approved filter
- **THEN** they see page 1 of their approved items
