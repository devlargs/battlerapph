## ADDED Requirements

### Requirement: Community verdict
The page of a battle with exactly two emcees SHALL have a Community tab beside the judges' tab showing each corner's stored vote count, its share as a percentage and a split bar. A battle with any other number of emcees SHALL show the judges without a Community tab.

#### Scenario: No votes yet
- **WHEN** a battle has no votes
- **THEN** both corners show 0 votes and the bar is split evenly

#### Scenario: Team battle
- **WHEN** a visitor opens a 2 vs 2 battle
- **THEN** the decision shows the judges and no Community tab

### Requirement: Community tally loading
Until the tally has loaded, the page SHALL NOT show counts. If it cannot be loaded, the page SHALL say so and offer to try again.

#### Scenario: Tally fails to load
- **WHEN** the tally cannot be loaded
- **THEN** no counts are shown and the visitor can try again

### Requirement: Voting from the battle page
A signed-in visitor SHALL be able to vote for a corner, see their pick marked, change it, or press it again to take it back. The counts SHALL update at once and be restored if saving fails. A signed-out visitor pressing a corner SHALL get the sign-in dialog and no vote SHALL be counted.

#### Scenario: Vote survives reload
- **WHEN** a signed-in visitor votes for a corner and reloads the page
- **THEN** their pick is still marked and counted

#### Scenario: Pressing both corners
- **WHEN** a signed-in visitor votes for one corner and then presses the other
- **THEN** their vote moves, and the total stays the same

#### Scenario: Signed-out press
- **WHEN** a signed-out visitor presses a corner
- **THEN** the sign-in dialog opens and the counts do not change

## MODIFIED Requirements

### Requirement: Judges' decision
The page SHALL list each official judge with their name, who they voted for and their comment, or "No official decision recorded" when there are none. The name of a judge who is an emcee SHALL link to their profile; any other judge's name SHALL be plain text.

#### Scenario: Battle without judging
- **WHEN** a battle has no judges recorded
- **THEN** the judges tab says "No official decision recorded"

#### Scenario: Judge who is not an emcee
- **WHEN** a battle was judged by someone who is not an emcee in the archive
- **THEN** their name is shown without a link
