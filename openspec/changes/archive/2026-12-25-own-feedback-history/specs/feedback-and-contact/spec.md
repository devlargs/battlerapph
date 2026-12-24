# Spec Delta

## ADDED Requirements

### Requirement: Own feedback history
A signed-in user SHALL be able to list only their own feedback, newest first, 20 at a time, optionally filtered by status. Each item SHALL give its status, when it was sent, what it is about (the battle for a line correction; the emcee, league or venue and the field otherwise, each with its name and page link when it still exists) and what was suggested.

#### Scenario: Listing
- **WHEN** a user who sent three feedback items opens their history
- **THEN** they see those three, newest first, and no one else's

#### Scenario: Signed out
- **WHEN** a caller without a session asks for a feedback history
- **THEN** nothing is returned

### Requirement: Withdrawing feedback
The author of a pending feedback item SHALL be able to withdraw it, which marks it withdrawn. A withdrawn item SHALL stay stored and still count towards the feedback limits. Withdrawing an item that is not pending, or that belongs to someone else, SHALL be refused and change nothing.

#### Scenario: Withdrawing a pending correction
- **WHEN** a user withdraws their pending line correction
- **THEN** it shows as Withdrawn in their history and is no longer pending for admins

#### Scenario: Withdrawing a reviewed item
- **WHEN** a user tries to withdraw an item that was already approved
- **THEN** it is refused and the item stays approved

#### Scenario: Someone else's item
- **WHEN** a user tries to withdraw another user's pending feedback
- **THEN** it is refused and nothing changes

### Requirement: Withdrawn is final
A withdrawn item SHALL NOT change to any other status, and only a pending item SHALL become withdrawn. In the admin feedback list, Withdrawn SHALL be a status filter and badge, and a withdrawn item SHALL offer neither Reject nor Approve.

#### Scenario: Admin cannot approve a withdrawn item
- **WHEN** an admin tries to approve or reject a withdrawn item
- **THEN** it is refused and the item stays withdrawn
