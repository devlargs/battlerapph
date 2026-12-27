# tournament-brackets Specification

## Purpose

Lets admins record a league's single-elimination tournament (such as FlipTop's Isabuhay) as a bracket: who was drawn against whom, which battle settled each match, who advanced, and who became champion.

## Requirements

### Requirement: Tournaments page
The admin console SHALL have a Tournaments page, reached from the navigation, that lists tournaments with search by name and shows each one's name, league, format, bracket size, year commenced ("—" when not set), champion ("—" until decided) and picture. Each row SHALL open that tournament's bracket.

#### Scenario: Finding a tournament
- **WHEN** an admin searches "isabuhay" on the Tournaments page
- **THEN** every tournament whose name contains "Isabuhay" is listed

#### Scenario: Opening a bracket
- **WHEN** an admin clicks a tournament in the list
- **THEN** the console opens that tournament's bracket page

#### Scenario: Year commenced in the list
- **WHEN** "Isabuhay 2026" commenced in 2026
- **THEN** its row shows 2026 in the Commenced column

### Requirement: Tournament form
The tournament form SHALL take a name, league, format (1 on 1 or 2 on 2, default 1 on 1), bracket size (4, 8, 16 or 32 entrants, default 16), an optional year commenced (a year, not a day, since a tournament runs all year), an optional picture and a Complete switch. Name and league SHALL be required, and the name SHALL be unique ignoring case and surrounding spaces. The year commenced SHALL be between 1990 and 2100. Format and bracket size SHALL be set only when creating.

#### Scenario: Creating Isabuhay
- **WHEN** an admin creates "Isabuhay 2026" for FlipTop, 1 on 1, 16 entrants
- **THEN** the tournament is saved with an empty bracket of 8 opening matches, 4 quarterfinals, 2 semifinals and 1 final

#### Scenario: Editing a tournament
- **WHEN** an admin edits an existing tournament
- **THEN** the form offers name, league, year commenced, picture and Complete, and no format or bracket size

#### Scenario: Setting the year commenced
- **WHEN** an admin sets the year commenced of "Isabuhay 2026" to 2026 and saves
- **THEN** the tournament shows 2026 as its year commenced

#### Scenario: Clearing the year commenced
- **WHEN** an admin clears the year commenced and saves
- **THEN** the tournament has no year commenced

#### Scenario: Duplicate name
- **WHEN** an admin saves "isabuhay 2026 " while "Isabuhay 2026" exists
- **THEN** the save fails with a message that the name is taken

### Requirement: Deleting a tournament
Only a superadmin SHALL be able to delete a tournament, after confirming. Deleting a tournament SHALL remove its entrants and matches and SHALL NOT change or delete any battle.

#### Scenario: Superadmin deletes
- **WHEN** a superadmin deletes a tournament with bound battles
- **THEN** the tournament and its bracket are gone and the battles are unchanged

#### Scenario: Admin cannot delete
- **WHEN** an admin who is not a superadmin views the Tournaments page
- **THEN** no delete action is offered, and a direct delete is refused

### Requirement: Bracket layout
The bracket page SHALL draw a two-sided bracket (see Two-sided bracket), each match showing its two sides, top and bottom (an emcee for 1 on 1, a team of two for 2 on 2), or "?" for a side not known yet. Rounds SHALL be named from the end: Finals, Semifinals, Quarterfinals, and "Elimination" for the opening round of a 16-entrant bracket; any other earlier round SHALL be named "Round of N".

#### Scenario: Round names for 16 entrants
- **WHEN** an admin opens a 16-entrant bracket
- **THEN** the left side shows Elimination, Quarterfinals and Semifinals columns, the right side shows Semifinals, Quarterfinals and Elimination columns, and Finals sits in the centre

#### Scenario: Round names for 32 entrants
- **WHEN** an admin opens a 32-entrant bracket
- **THEN** each side shows Round of 32, Round of 16, Quarterfinals and Semifinals columns, and Finals sits in the centre

#### Scenario: Which half a match is in
- **WHEN** an admin opens a 16-entrant bracket
- **THEN** opening matches 1 to 4 and quarterfinals 1 and 2 are on the left side, opening matches 5 to 8 and quarterfinals 3 and 4 are on the right side

#### Scenario: Undecided later rounds
- **WHEN** no opening match has a winner yet
- **THEN** every quarterfinal side shows "?"

### Requirement: Opening-round entrants
The admin SHALL set the sides of every opening-round match: one emcee per side for 1 on 1, exactly two emcees per side for 2 on 2. A side MAY be left empty until announced. No emcee SHALL appear twice among a tournament's entrants. Only opening-round sides are entered by hand; every later side SHALL come from the winner of the match that feeds it.

#### Scenario: Filling the opening round
- **WHEN** an admin sets Shehyee vs Bagsik as the first opening match of a 1 on 1 bracket
- **THEN** the bracket shows Shehyee vs Bagsik in that match

#### Scenario: Incomplete team
- **WHEN** an admin saves a 2 on 2 side with one emcee
- **THEN** the save fails with a message that each side needs two emcees

#### Scenario: Same emcee twice
- **WHEN** an admin places Sinio in two opening-round sides
- **THEN** the save fails with a message that an emcee can only enter once

#### Scenario: Changing a decided match's sides
- **WHEN** an admin changes a side of an opening match that already has a battle or a winner
- **THEN** the save fails with a message to clear that match first

### Requirement: Binding a battle to a match
The admin SHALL be able to bind an existing battle to a match whose two sides are both known. The battle SHALL be of the tournament's format, not promo and not a part, and its emcees SHALL be exactly the emcees of the two sides. A battle SHALL be bound to at most one match across all tournaments. The battle picker SHALL only offer battles that meet these rules. The admin SHALL be able to unbind it.

#### Scenario: Binding the right battle
- **WHEN** an admin binds "Shehyee vs Bagsik" to the Shehyee vs Bagsik match
- **THEN** the match shows the battle's name

#### Scenario: Battle with other emcees
- **WHEN** a battle whose emcees are not exactly the match's sides is bound through the API
- **THEN** the save fails with a message that the battle's emcees do not match

#### Scenario: Side still unknown
- **WHEN** a quarterfinal's sides are not both decided
- **THEN** no battle can be bound to it

#### Scenario: Battle already used
- **WHEN** an admin binds a battle that is already bound to another match
- **THEN** the save fails with a message that the battle is already in a bracket

### Requirement: Binding a winner
The admin SHALL be able to pick the winning side of a match whose two sides are known, with or without a bound battle, and clear it. When the bound battle has a recorded winner, the match winner SHALL be the side holding the battle's winners: binding such a battle SHALL set it, and picking the other side SHALL fail.

#### Scenario: Winner before the video is out
- **WHEN** an admin picks Shehyee as the winner of Shehyee vs Bagsik with no battle bound
- **THEN** Shehyee is marked as the winner

#### Scenario: Battle with a result
- **WHEN** an admin binds a battle whose recorded winner is Bagsik
- **THEN** Bagsik's side is marked as the match winner

#### Scenario: Winner against the battle's result
- **WHEN** a match's bound battle was won by Bagsik and the admin picks Shehyee
- **THEN** the save fails with a message that the winner must match the battle's result

#### Scenario: Battle result edited later
- **WHEN** a bound battle's winners are later changed on the Battles page so they no longer match the match winner
- **THEN** the bracket page flags that match as disagreeing with its battle's result

### Requirement: Winners advance
A match's winner SHALL fill the matching side of the next round's match (the winners of matches 1 and 2 meet, then 3 and 4, and so on). A match SHALL NOT be changed (its sides, battle or winner) while the match it feeds has a battle or a winner.

#### Scenario: Advancing to the quarterfinals
- **WHEN** Shehyee wins opening match 1 and Slockone wins opening match 2
- **THEN** the first quarterfinal shows Shehyee vs Slockone

#### Scenario: Clearing a winner that already advanced
- **WHEN** an admin clears Shehyee's opening win after the first quarterfinal has a winner
- **THEN** the save fails with a message to clear the later round first

#### Scenario: Clearing a winner that has not been used
- **WHEN** an admin changes the winner of an opening match whose quarterfinal has no battle or winner
- **THEN** the new winner takes that quarterfinal side

### Requirement: Champion
The winner of the final SHALL be the tournament's champion, shown on the bracket page and in the Tournaments list.

#### Scenario: Crowning the champion
- **WHEN** an admin picks the winner of the Finals
- **THEN** the bracket page and the Tournaments list show that side as champion

#### Scenario: Champion cleared
- **WHEN** an admin clears the Finals winner
- **THEN** the tournament shows no champion

### Requirement: Tournament access
Tournaments, entrants and matches SHALL be readable by anyone. Creating and changing them SHALL require role admin or superadmin, and deleting a tournament SHALL require superadmin.

#### Scenario: Signed-out write
- **WHEN** an anonymous client tries to create a tournament
- **THEN** the write is refused

### Requirement: Two-sided bracket
For every round before the Finals, the first half of its matches SHALL be drawn on the left side and the second half on the right side. The left side's rounds SHALL flow left to right, the right side's right to left, with the Finals in the centre. The sides SHALL be labelled "Left bracket" and "Right bracket", and lines SHALL join each pair of matches to the match they feed.

#### Scenario: Mirrored halves
- **WHEN** an admin opens an 8-entrant bracket
- **THEN** quarterfinals 1 and 2 feed semifinal 1 on the left, quarterfinals 3 and 4 feed semifinal 2 on the right, and both semifinals point into the Finals in the centre

### Requirement: Match form names sides by position
The match form SHALL be titled with the match's side of the bracket (Left bracket, Right bracket, or Finals), round and match number, and SHALL name its two sides "Top" and "Bottom", matching where they are drawn on the bracket.

#### Scenario: Opening a right-side match
- **WHEN** an admin opens opening match 6 of a 16-entrant bracket
- **THEN** the form is titled "Right bracket · Elimination · Match 6" and offers Top and Bottom sides

#### Scenario: Opening the final
- **WHEN** an admin opens the Finals match
- **THEN** the form is titled "Finals" and offers Top and Bottom sides

### Requirement: Bracket page details
The bracket page SHALL show the tournament's name, league, format, bracket size, year commenced (when set), champion and picture above the bracket.

#### Scenario: Year commenced on the bracket page
- **WHEN** an admin opens the bracket of a tournament that commenced in 2026
- **THEN** the page shows "Commenced 2026" under the tournament's name

### Requirement: Completion follows the final
A tournament SHALL become complete when its final gets a winner and SHALL stop being complete when that winner is removed. While the final has a winner, saving the tournament SHALL keep it complete whatever the Complete switch says. The switch SHALL still mark a tournament without a champion as complete.

#### Scenario: Final decided
- **WHEN** an admin sets the winner of the final of an ongoing tournament
- **THEN** the tournament is complete in the admin console and on the website

#### Scenario: Winner removed
- **WHEN** an admin clears the final's winner
- **THEN** the tournament is ongoing again

#### Scenario: Switch turned off
- **WHEN** an admin turns Complete off on a tournament whose final has a winner and saves
- **THEN** the tournament stays complete

### Requirement: Tournament accolades
A tournament's results SHALL be kept in its emcees' accolades: each emcee on the winning side of the final SHALL have "🏆 <tournament name> Champion", each emcee on its losing side "🥈 <tournament name> Finalist", and each emcee on the losing side of a semifinal "🥉 <tournament name> Semi-Finalist". An accolade SHALL be added as soon as the match that earns it has a winner, and only once.

#### Scenario: Final decided
- **WHEN** an admin picks Aklas as the winner of the Isabuhay 2013 final against BLKD
- **THEN** Aklas's accolades include "🏆 Isabuhay 2013 Champion" and BLKD's include "🥈 Isabuhay 2013 Finalist"

#### Scenario: Semifinal decided
- **WHEN** an admin picks the winner of an Isabuhay 2013 semifinal that Sinio lost
- **THEN** Sinio's accolades include "🥉 Isabuhay 2013 Semi-Finalist" and the winner gets no accolade yet

#### Scenario: Team tournament
- **WHEN** Shehyee and Smugglaz win the final of the 2 on 2 tournament "Dos Por Dos"
- **THEN** both have "🏆 Dos Por Dos Champion"

#### Scenario: Accolade already there
- **WHEN** a result earns an accolade the emcee already has
- **THEN** it is listed once

### Requirement: Tournament accolades follow the bracket
An accolade SHALL be removed when a changed or cleared result no longer earns it. Renaming a tournament SHALL rename its accolades, and deleting it SHALL remove them. No other accolade SHALL be changed.

#### Scenario: Result corrected
- **WHEN** an admin changes the winner of a decided final to the other side
- **THEN** the two sides' accolades swap, and clearing the winner removes both

#### Scenario: Tournament renamed or deleted
- **WHEN** a tournament with a champion is renamed
- **THEN** its accolades carry the new name
- **WHEN** a superadmin deletes it
- **THEN** its accolades are removed and the emcees' other accolades stay
