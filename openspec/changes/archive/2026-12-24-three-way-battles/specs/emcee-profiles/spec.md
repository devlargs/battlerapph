## MODIFIED Requirements

### Requirement: Battle history opponents
Each row in the emcee's battle history SHALL name the emcee's opponents as "vs" followed by their aliases, joined with " & " for two and with commas and a final " & " for more. In a one-on-one battle the opponent is the other emcee. In a 1v1v1 (three-way) battle and in a Royal Rumble the opponents are every other emcee. In a team battle with a recorded result, the opponents are the emcees on the other side of the result: everyone who did not win when the emcee won, and the winners when the emcee lost. A team battle with no recorded result SHALL show the battle's name with no "vs", because its sides are not known. When a battle that is not a promo has no recorded result, the row's picture SHALL be the battle's YouTube thumbnail, or an empty placeholder when the battle has no YouTube video. The link to an opponent's profile SHALL show in the row's details only when there is exactly one opponent.

#### Scenario: Won dos por dos
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** Sinio's row reads "vs Pricetagg & Kris Delano" (in the battle's emcee order)

#### Scenario: Lost dos por dos
- **WHEN** Sinio and a partner lose a 2v2 to M Zhayt and Shernan
- **THEN** Sinio's row reads "vs M Zhayt & Shernan" and does not name his partner

#### Scenario: Team battle without a result
- **WHEN** a listed 2v2 has no recorded winner
- **THEN** the row shows the battle's name and no "vs"

#### Scenario: Row picture is the video thumbnail
- **WHEN** a listed battle that is not a promo has no recorded result and has a YouTube video
- **THEN** the row's picture is that video's thumbnail, not an emcee's photo

#### Scenario: Battle without a video
- **WHEN** a listed battle that is not a promo has no recorded result and no YouTube video
- **THEN** the row shows an empty placeholder where the thumbnail would be

#### Scenario: One-on-one
- **WHEN** a listed battle has exactly two emcees
- **THEN** the row reads "vs" and the other emcee, and its details link to that emcee's profile whether or not the battle has a result

#### Scenario: Three-way battle
- **WHEN** an emcee is listed in a 1v1v1 battle against Emcee B and Emcee C
- **THEN** the row reads "vs Emcee B & Emcee C" whether or not the battle has a result

### Requirement: Records by format
The emcee profile SHALL show a "Records by format" section listing an "Overall" record across every battle format, followed by one record per battle format in which the emcee has at least one counted battle, in the order 1v1, 1v1v1, 2v2, 3v3, 5v5, Royal Rumble. Each record SHALL show wins, losses and win rate (wins divided by counted battles, rounded to a whole percent). A counted battle is one of the emcee's battles that is not a promo battle and has a recorded winner; a battle uploaded in parts counts once. The emcee wins a counted battle when they are among its recorded winners and loses it otherwise, including a 1v1v1 or Royal Rumble won by someone else. When the emcee has no counted battles the section SHALL say no results are recorded yet.

#### Scenario: Formats listed
- **WHEN** an emcee has 3 decided 1v1 battles (2 won) and 2 decided 2v2 battles (1 won)
- **THEN** the section shows Overall 3–2 at 60%, 1v1 2–1 at 67% and 2v2 1–1 at 50%, and no row for 3v3, 5v5 or Royal Rumble

#### Scenario: Royal Rumble loss
- **WHEN** the emcee is in a Royal Rumble whose recorded winner is another emcee
- **THEN** the Royal Rumble record counts it as a loss

#### Scenario: Excluded battles
- **WHEN** a battle is a promo battle or has no recorded winner
- **THEN** it is not counted in any record

### Requirement: Battle history format filter
The battle history SHALL have a "Format" filter with "All formats" selected by default, followed only by the formats of the emcee's listed battles, in the order 1v1, 1v1v1, 2v2, 3v3, 5v5, Royal Rumble. Picking a format SHALL list only battles of that format, combined with the league filter, and the "x of y" count SHALL reflect both filters. The filter SHALL be hidden when the emcee's battles are all one format.

#### Scenario: Only formats the emcee battled in
- **WHEN** an emcee has battled only in 1v1 and 2v2
- **THEN** the format filter offers "All formats", "1v1" and "2v2", and no 3v3, 5v5 or Royal Rumble

#### Scenario: Filter by format
- **WHEN** a visitor picks "2v2" in the battle history's format filter
- **THEN** only the emcee's 2v2 battles are listed with an "x of y" count

#### Scenario: Combined with league
- **WHEN** a visitor picks "FlipTop" as the league and "1v1" as the format
- **THEN** only the emcee's 1v1 FlipTop battles are listed

#### Scenario: No match
- **WHEN** the chosen league and format leave no battles
- **THEN** the history shows an empty state with a button that resets both filters

#### Scenario: Single format
- **WHEN** every battle of the emcee is a 1v1
- **THEN** the format filter is not shown
