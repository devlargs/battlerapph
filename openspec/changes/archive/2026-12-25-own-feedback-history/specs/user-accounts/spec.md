# Spec Delta

## ADDED Requirements

### Requirement: Feedback on the settings page
For a signed-in user, `/account/settings` SHALL show a "Your feedback" section listing their feedback with its status (Pending, Approved, Rejected, Withdrawn), filters for All, Pending, Approved, Rejected and Withdrawn, "Load more" when there is more, and a Withdraw control on pending items that asks for confirmation first. Signed-out visitors SHALL NOT see the section.

#### Scenario: Seeing a rejected correction
- **WHEN** an admin rejected a user's line correction and the user opens their settings
- **THEN** that correction is listed as Rejected with the battle it was for

#### Scenario: Withdrawing from settings
- **WHEN** a user presses Withdraw on a pending item and confirms
- **THEN** the item shows as Withdrawn and no longer offers Withdraw

#### Scenario: No feedback yet
- **WHEN** a signed-in user who never sent feedback opens their settings
- **THEN** the section says they have not sent any corrections yet and how to send one
