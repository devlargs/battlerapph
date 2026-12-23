## ADDED Requirements

### Requirement: One vote per account per battle
A signed-in user SHALL be able to vote for one emcee who took part in a battle, change that vote to another participant, or take it back. Each account SHALL hold at most one vote per battle. Votes SHALL NOT be accepted for royal rumble battles or for an emcee who is not in the battle.

#### Scenario: Changing a vote
- **WHEN** a user who voted for emcee A votes for emcee B in the same battle
- **THEN** the battle has one vote from that user, for emcee B

#### Scenario: Voting for an outsider
- **WHEN** a user votes for an emcee who is not in the battle
- **THEN** the vote is refused

#### Scenario: Signed-out vote
- **WHEN** a caller without a session tries to store a vote
- **THEN** the vote is refused

### Requirement: Public tally
Anyone SHALL be able to read, per battle, the number of votes for each participant and the total. A signed-in caller SHALL also learn which emcee they voted for. Nobody SHALL be able to read which other user voted for whom.

#### Scenario: Reading another user's vote
- **WHEN** a signed-in user reads the votes table for a battle
- **THEN** only their own vote is returned

#### Scenario: Anonymous tally
- **WHEN** a signed-out visitor reads the tally of a battle with 3 votes for A and 1 for B
- **THEN** they get A: 3, B: 1, total 4 and no own vote

### Requirement: Votes leave with the account
Deleting an account SHALL delete its votes, and the tallies SHALL drop accordingly.

#### Scenario: Deleted voter
- **WHEN** a user who voted for A deletes their account
- **THEN** A's count goes down by one
