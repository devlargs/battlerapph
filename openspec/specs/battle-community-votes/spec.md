# battle-community-votes Specification

## Purpose
Defines who may vote for the winner of a battle, how votes are kept and what the public tally shows.

## Requirements

### Requirement: One vote per account per battle
A signed-in user SHALL be able to vote for one emcee who took part in a battle, change that vote to another participant, or take it back. Each account SHALL hold at most one vote per battle, however often it votes. Votes SHALL NOT be accepted for a battle that does not have exactly two emcees or for an emcee who is not in the battle.

#### Scenario: Changing a vote
- **WHEN** a user who voted for emcee A votes for emcee B in the same battle
- **THEN** the battle has one vote from that user, for emcee B

#### Scenario: Voting twice
- **WHEN** a user votes for emcee A twice in the same battle
- **THEN** A has one vote from that user

#### Scenario: Team battle
- **WHEN** a user votes in a 2 vs 2 battle
- **THEN** the vote is refused

#### Scenario: Voting for an outsider
- **WHEN** a user votes for an emcee who is not in the battle
- **THEN** the vote is refused

#### Scenario: Signed-out vote
- **WHEN** a caller without a session tries to store a vote
- **THEN** the vote is refused

### Requirement: Public tally
Anyone SHALL be able to read, per battle, the number of votes for each participant and the total. A signed-in caller SHALL also learn which emcee they voted for. Nobody SHALL be able to read which other user voted for whom.

#### Scenario: Reading another user's vote
- **WHEN** a signed-in user tries to read the stored votes directly
- **THEN** the read is refused

#### Scenario: Anonymous tally
- **WHEN** a signed-out visitor reads the tally of a battle with 3 votes for A and 1 for B
- **THEN** they get A: 3, B: 1, total 4 and no own vote

### Requirement: Votes survive edits to the battle
Saving a battle in the admin console SHALL keep its votes. A vote for an emcee who is no longer in the battle SHALL NOT be counted.

#### Scenario: Admin fixes a battle's name
- **WHEN** an admin saves a battle that has votes, with the same emcees
- **THEN** the tally is unchanged

#### Scenario: Emcee replaced
- **WHEN** an admin replaces emcee A with emcee C in a battle where A had votes
- **THEN** the tally shows no votes for A and none for C

### Requirement: Votes leave with the account
Deleting an account SHALL delete its votes, and the tallies SHALL drop accordingly.

#### Scenario: Deleted voter
- **WHEN** a user who voted for A deletes their account
- **THEN** A's count goes down by one
