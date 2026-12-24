## ADDED Requirements

### Requirement: Battle history format filter
The battle history SHALL have a "Format" filter with "All formats" selected by default, followed only by the formats of the emcee's listed battles, in the order 1v1, 2v2, 3v3, 5v5, Royal Rumble. Picking a format SHALL list only battles of that format, combined with the league filter, and the "x of y" count SHALL reflect both filters. The filter SHALL be hidden when the emcee's battles are all one format.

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
