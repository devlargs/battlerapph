# verse-editing

## ADDED Requirements

### Requirement: Moving lines to judging
The selected-lines bar SHALL offer "Move to judging" in the Lyrics tab of a battle that is not promo. It SHALL put every selected line in the Judging section as one judge's comment and SHALL leave the lines in the transcript with their text, time, place and tags. The move SHALL be one undo step, SHALL clear the selection, SHALL say which judge the lines went to, and SHALL be stored when the lines are saved.

#### Scenario: First judge
- **WHEN** an admin selects ten Unassigned lines and clicks Move to judging
- **THEN** all ten are in Judging with the speaker "Judge 1", nothing is selected, and a message names Judge 1

#### Scenario: Undo
- **WHEN** an admin moves lines to judging and presses Ctrl+Z
- **THEN** the lines have their earlier rounds and speakers again

#### Scenario: Promo battle
- **WHEN** an admin selects lines of a promo battle
- **THEN** Move to judging is not offered

### Requirement: Speaker of lines moved to judging
Lines moved to judging SHALL get one speaker: the one they already share when that is a name other than "Unassigned", a battler or a placeholder used by other lines, otherwise the next free placeholder "Judge 1", "Judge 2" and so on.

#### Scenario: Next judge
- **WHEN** the admin then selects the following eight lines and clicks Move to judging
- **THEN** those eight have the speaker "Judge 2" and Judge 1's lines are unchanged

#### Scenario: Speaker already set
- **WHEN** all selected lines have the speaker "Loonie", who is not in the battle, and the admin clicks Move to judging
- **THEN** they are in Judging and still have the speaker "Loonie"
