## ADDED Requirements

### Requirement: Community verdict
The battle page SHALL have a Community tab beside the judges' tab showing each corner's vote count, its share as a percentage and a split bar, from the stored tally. A signed-in visitor SHALL be able to vote for a corner, see their pick marked, change it, or press their pick again to take it back; the counts SHALL update at once and be restored if saving fails. A signed-out visitor pressing a corner SHALL get the sign-in dialog and no vote SHALL be counted. The page SHALL NOT say that votes are kept on the device.

#### Scenario: Vote survives reload
- **WHEN** a signed-in visitor votes for a corner and reloads the page
- **THEN** their pick is still marked and counted

#### Scenario: Signed-out press
- **WHEN** a signed-out visitor presses a corner
- **THEN** the sign-in dialog opens and the counts do not change

#### Scenario: No votes yet
- **WHEN** a battle has no votes
- **THEN** both corners show 0 votes and the bar is split evenly
