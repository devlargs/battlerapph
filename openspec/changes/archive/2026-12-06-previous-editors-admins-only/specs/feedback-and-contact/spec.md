## ADDED Requirements

### Requirement: Previous editors credit
For a page, the API SHALL return up to 3 people who approved earlier feedback on it (skipping the newest approval, looking at up to 50 earlier ones), most recent first, with only their id and username. Only people whose current role is admin or superadmin SHALL be listed.

#### Scenario: Approver is still an admin
- **WHEN** an admin approved an earlier feedback on a page
- **THEN** that admin is listed among the page's previous editors

#### Scenario: Approver is no longer an admin
- **WHEN** the person who approved an earlier feedback now has role `user`
- **THEN** they are not listed among the page's previous editors
