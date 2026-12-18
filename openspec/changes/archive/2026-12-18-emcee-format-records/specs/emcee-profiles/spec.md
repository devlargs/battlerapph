## ADDED Requirements

### Requirement: Records by format
The emcee profile SHALL show a "Records by format" section listing an "Overall" record across every battle format, followed by one record per battle format in which the emcee has at least one counted battle, in the order 1v1, 2v2, 3v3, 5v5, Royal Rumble. Each record SHALL show wins, losses and win rate (wins divided by counted battles, rounded to a whole percent). A counted battle is one of the emcee's battles that is not a promo battle and has a recorded winner; a battle uploaded in parts counts once. The emcee wins a counted battle when they are among its recorded winners and loses it otherwise, including a Royal Rumble won by someone else. When the emcee has no counted battles the section SHALL say no results are recorded yet.

#### Scenario: Formats listed
- **WHEN** an emcee has 3 decided 1v1 battles (2 won) and 2 decided 2v2 battles (1 won)
- **THEN** the section shows Overall 3–2 at 60%, 1v1 2–1 at 67% and 2v2 1–1 at 50%, and no row for 3v3, 5v5 or Royal Rumble

#### Scenario: Royal Rumble loss
- **WHEN** the emcee is in a Royal Rumble whose recorded winner is another emcee
- **THEN** the Royal Rumble record counts it as a loss

#### Scenario: Excluded battles
- **WHEN** a battle is a promo battle or has no recorded winner
- **THEN** it is not counted in any record

### Requirement: Records by format league filter
The "Records by format" section SHALL have a league filter with "All leagues" selected by default, followed by every league the emcee battled in. Picking a league SHALL limit every record in the section, including Overall, to battles from that league, and hide formats with no counted battles in it. The filter SHALL not change the battle history's own league filter or the career strip.

#### Scenario: Filter by league
- **WHEN** a visitor picks "FlipTop" in the section's league filter
- **THEN** Overall and each format row count only FlipTop battles, and the battle history list is unchanged
