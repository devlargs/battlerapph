## ADDED Requirements

### Requirement: Top contributors band
The home page SHALL show a "Top contributors" band listing up to 5 users, each with rank, username, approved corrections count and annotations count. The band SHALL be hidden when nobody qualifies or the list cannot be loaded, without affecting the rest of the page.

#### Scenario: Nobody qualifies
- **WHEN** no user has an approved feedback item or an annotation
- **THEN** the home page shows no "Top contributors" band

#### Scenario: List fails
- **WHEN** the top contributors request fails
- **THEN** the band is not shown and every other home page section still loads

### Requirement: Top contributors ranking
Contributors SHALL be ranked by the number of their content feedback items that admins approved, then by the number of line annotations they wrote, then by username A to Z. Only users whose current role is `user` and who have at least one approved feedback or one annotation SHALL be listed.

#### Scenario: Ranked by approved corrections
- **WHEN** user A has 4 approved feedback items and 0 annotations and user B has 2 approved feedback items and 30 annotations
- **THEN** A is ranked above B

#### Scenario: Tie on corrections
- **WHEN** users A and B each have 3 approved feedback items and A has more annotations
- **THEN** A is ranked above B

#### Scenario: Pending and rejected feedback do not count
- **WHEN** a user's feedback is still pending or was rejected
- **THEN** it does not add to their approved corrections count

#### Scenario: Admins are not listed
- **WHEN** an admin has written annotations
- **THEN** the admin does not appear under "Top contributors"

#### Scenario: Deleted account
- **WHEN** a contributor deletes their account
- **THEN** they no longer appear under "Top contributors"

### Requirement: Top contributors privacy
The public top contributors list SHALL expose only each contributor's username and two counts.

#### Scenario: No private details
- **WHEN** the top contributors list is requested without signing in
- **THEN** each entry contains only the username and the two counts, never an email, real name or user id
