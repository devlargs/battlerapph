## ADDED Requirements

### Requirement: Most referenced emcees
The home page SHALL show a "Most referenced" band with up to 6 emcees from the Emcees reference leaderboard (the same ranking as `/stats`), each with its rank, name, optional subtitle and reference count, and a "Full leaderboards" link to `/stats`. An entry SHALL link to the emcee's page when the emcee has a slug and SHALL show the name without a link otherwise. The band SHALL be hidden when the leaderboard has no emcees or cannot be loaded, without affecting the rest of the page.

#### Scenario: Top referenced emcee
- **WHEN** one emcee is ranked 1 in the Emcees section of `/stats`
- **THEN** that emcee is the first entry under "Most referenced" on the home page with the same reference count

#### Scenario: More than six referenced emcees
- **WHEN** 20 emcees have references
- **THEN** the home page shows only ranks 1 to 6

#### Scenario: No references yet
- **WHEN** no emcee has been referenced
- **THEN** the home page shows no "Most referenced" band

#### Scenario: Leaderboard fails
- **WHEN** the leaderboard request fails
- **THEN** the "Most referenced" band is not shown and every other home page section still loads
