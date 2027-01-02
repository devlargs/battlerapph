## MODIFIED Requirements

### Requirement: Moving lines to judging
The selected-lines bar SHALL offer "Move to judging" in the Lyrics tab of a battle that is not promo while at least one selected line is not in Judging. It SHALL put every selected line in the Judging section as one judge's comment and SHALL leave the lines in the transcript with their text, time, place and tags. The move SHALL be one undo step, SHALL clear the selection, SHALL say which judge the lines went to, and SHALL be stored when the lines are saved.

#### Scenario: First judge
- **WHEN** an admin selects ten Unassigned lines and clicks Move to judging
- **THEN** all ten are in Judging with the speaker "Judge 1", nothing is selected, and a message names Judge 1

#### Scenario: Undo
- **WHEN** an admin moves lines to judging and presses Ctrl+Z
- **THEN** the lines have their earlier rounds and speakers again

#### Scenario: Promo battle
- **WHEN** an admin selects lines of a promo battle
- **THEN** Move to judging is not offered

## ADDED Requirements

### Requirement: Selection already in judging
When every selected line is in Judging, the selected-lines bar SHALL say "Moved to judging" in place of the "Move to judging" button, whichever control put the lines there. It SHALL then offer "Group as one judge" only when giving the lines one speaker, by the rules for lines moved to judging, would change a line's speaker.

#### Scenario: Round set to Judging
- **WHEN** an admin selects lines that all have the speaker "Loonie", who is not in the battle, and sets their round to Judging
- **THEN** the bar says "Moved to judging" and offers neither Move to judging nor Group as one judge

#### Scenario: Only some lines in Judging
- **WHEN** an admin selects one line in Judging and one in Round 3
- **THEN** Move to judging is offered

#### Scenario: Splitting a judge
- **WHEN** an admin selects some of Judge 1's lines and clicks Group as one judge
- **THEN** those lines have the next free placeholder speaker and Judge 1 keeps the rest

### Requirement: Lines in Judging are marked
In the Lyrics tab of a battle that is not promo, every line in Judging SHALL have a mark named "Moved to judging", and a collapsed row whose lines are all in Judging SHALL say "Moved to judging". The mark SHALL follow the line's round at once, also when the Rounds column is hidden.

#### Scenario: Collapsed judge
- **WHEN** an admin collapses the 36 lines of a judge, all in Judging
- **THEN** the row says "Moved to judging"

#### Scenario: Line taken out of Judging
- **WHEN** an admin changes a marked line's round to Round 3
- **THEN** the line has no mark
