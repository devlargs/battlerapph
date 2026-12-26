# battle-judging Specification

## Purpose
Defines how admins record the official judges of a battle, their comments and votes.

## Requirements

### Requirement: Judging only for non-promo battles
Judging SHALL be offered only for non-promo battles; saving judging for a promo battle SHALL fail with `battle_judging_promo`.

#### Scenario: Promo battle
- **WHEN** judging is saved for a promo battle through the API
- **THEN** the save fails with `battle_judging_promo`

### Requirement: Judges
A judge SHALL be either an emcee or a non-emcee judge. A non-emcee judge given by name SHALL reuse the existing judge with that name ignoring case, or be created.

#### Scenario: New judge name
- **WHEN** judging is saved with a judge name no judge has
- **THEN** a new judge with that name is created

### Requirement: Votes
Every judge SHALL vote for exactly as many different emcees as the battle's format has winners (1 for 1v1, 1v1v1 and Royal Rumble, 2 for 2v2, 3 for 3v3, 5 for 5v5), each one of the battle's emcees, and SHALL include a non-empty comment. Saving judging that breaks this SHALL fail, through the console or the API.

#### Scenario: Vote for a non-participant
- **WHEN** judging includes a vote for an emcee not in the battle
- **THEN** the save fails

#### Scenario: Too few votes in a 2v2
- **WHEN** judging for a 2v2 battle has a judge with one vote
- **THEN** the save fails with `battle_judging_vote_count`

#### Scenario: Two votes in a three-way battle
- **WHEN** judging for a 1v1v1 battle has a judge with two votes
- **THEN** the save fails with `battle_judging_vote_count`

#### Scenario: Empty comment through the API
- **WHEN** judging is saved through the API with a judge whose comment is empty
- **THEN** the save fails with `battle_judging_content`

### Requirement: Judge eligibility
Saving judging SHALL fail when an emcee judge is one of the battle's emcees (`battle_judging_battler`, shown as "Judge cannot be the same as battler"), when the same judge appears twice (`battle_judging_duplicate`), or when a judge id belongs to no existing emcee or judge (`battle_judging_unknown_judge`).

#### Scenario: Battler as judge
- **WHEN** judging names one of the battle's emcees as a judge
- **THEN** the save fails and the console shows "Judge cannot be the same as battler"

#### Scenario: Same judge twice
- **WHEN** judging lists the same judge twice
- **THEN** the save fails with `battle_judging_duplicate`

#### Scenario: Unknown judge id
- **WHEN** judging names a judge id that no emcee or judge has
- **THEN** the save fails with `battle_judging_unknown_judge`

### Requirement: Saving replaces judging
Saving SHALL replace the battle's whole judging list in the given order and confirm "Judges updated successfully!".

#### Scenario: Removing a judge
- **WHEN** an admin removes a judge and saves
- **THEN** that judge no longer appears on the battle

### Requirement: Making a battle promo clears its judging
When a battle that is not promo is saved as promo, its stored judging SHALL be removed in the same save, so a promo battle never keeps judging.

#### Scenario: Judged battle made promo
- **WHEN** an admin switches promo on for a battle that has judging and saves
- **THEN** the battle has no judging, and the site shows no judges for it

#### Scenario: Promo switched back off
- **WHEN** an admin later switches that battle's promo off
- **THEN** it still has no judging until judging is entered again

### Requirement: Judging starts from the transcript
The Judging window SHALL list the battle's saved judges, followed by one card for each judge's comment found in the saved transcript's Judging section, in the order they were said. Each card SHALL have its comment filled in and SHALL show when it was said, with a link to that moment when the battle has a video. When the speaker is the name of an emcee or judge, that judge SHALL be filled in. A comment that a saved judge already has SHALL NOT be listed again.

#### Scenario: Judge and vote only
- **WHEN** a battle's saved transcript has Judging lines by "Judge 1" and an admin opens Judging, picks a judge and a vote, and saves
- **THEN** the judging is saved with those lines as the judge's comment, without anything typed

#### Scenario: Named speaker
- **WHEN** the Judging lines have the speaker "Loonie" and an emcee has that alias
- **THEN** the card opens with Loonie as the judge

#### Scenario: Opened again
- **WHEN** an admin saves the judge for "Judge 1" and opens Judging again
- **THEN** that comment is listed once, on the saved judge

#### Scenario: Nothing in the transcript
- **WHEN** a battle has no saved judges and no Judging lines
- **THEN** one empty card is shown, with a hint on how to move lines to judging

#### Scenario: Transcript cannot be loaded
- **WHEN** loading the transcript fails
- **THEN** a message says so and the saved judges can still be edited

### Requirement: Which lines form a judge's comment
Judging lines with the same speaker SHALL form one comment, and Unassigned lines SHALL form one comment for each uninterrupted run. Hidden lines and lines by the battle's own emcees SHALL be left out.

#### Scenario: Host in between
- **WHEN** lines by "Judge 1" are interrupted by a hidden line and then go on
- **THEN** one comment has all of Judge 1's lines without the hidden one

#### Scenario: Round set by hand
- **WHEN** two runs of Unassigned lines in Judging have a line by "Judge 1" between them
- **THEN** three comments are listed

### Requirement: Filling in a judge
Each card SHALL have one judge field that searches emcees and other judges together and offers to add a name that neither has, a vote button for each of the battle's emcees, and the comment as editable plain text. The battle's emcees and judges on other cards SHALL NOT be offered as judge. When a judge has one vote, picking another emcee SHALL move the vote. Cards SHALL be removable, and more SHALL be addable by hand.

#### Scenario: New name
- **WHEN** an admin types a name no emcee or judge has
- **THEN** the field offers to add it, and saving creates that judge

#### Scenario: Changing a vote
- **WHEN** an admin of a 1v1 battle picks one emcee and then the other
- **THEN** only the second has the vote

#### Scenario: Correcting a saved judge
- **WHEN** an admin changes the vote on a saved judge's card and saves
- **THEN** the battle's judging has the new vote and nothing else changed

### Requirement: Unfinished cards
Saving SHALL leave out transcript cards the admin has not changed, SHALL say beforehand how many, and SHALL offer them again the next time. Any other card without a judge, the right number of votes or a comment SHALL stop the save and show what is missing on that card.

#### Scenario: One of three filled in
- **WHEN** three comments come from the transcript and the admin fills in only the first and saves
- **THEN** one judge is saved, and opening Judging again shows it with the other two still to fill in

#### Scenario: Vote missing
- **WHEN** an admin picks a judge on a card but no vote and saves
- **THEN** nothing is saved and the card says a vote is missing
