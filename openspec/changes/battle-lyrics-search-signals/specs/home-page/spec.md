## MODIFIED Requirements

### Requirement: Site statement
The home page SHALL open with a statement of what the site is, above the featured battle: the heading "Philippine battle rap lyrics and transcripts", which SHALL be the page's only top-level heading and the same every month, and two or three sentences naming Battle Rap PH, Battle Rap Philippines, BattleRapPH, FlipTop and other leagues, calling the battles rap battles, with the number of battles and emcees and about how many lines are transcribed. The line count SHALL be an estimate rounded down to the nearest 10,000, and SHALL be left out when it is unknown or lower than that. The sentence with counts SHALL be left out when the counts cannot be loaded. The featured match-up SHALL be a second-level heading whose text reads with spaces around "vs". The footer's description of the site SHALL name Battle Rap Philippines.

#### Scenario: One top-level heading
- **WHEN** a search engine reads the home page while Si7ick vs Ivar is the featured battle
- **THEN** the only top-level heading is "Philippine battle rap lyrics and transcripts" and a second-level heading reads "Si7ick vs Ivar"

#### Scenario: Counts in the statement
- **WHEN** the archive holds 1,366 battles, 440 emcees and an estimated 536,000 lines
- **THEN** the statement says 1,366 battles, 440 emcees and about 530,000 lines

#### Scenario: Counts not loaded
- **WHEN** the site counts cannot be loaded
- **THEN** the statement still shows, without numbers
