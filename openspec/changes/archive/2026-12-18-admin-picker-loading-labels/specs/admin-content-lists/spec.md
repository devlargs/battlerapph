## ADDED Requirements

### Requirement: Pickers load selected names before showing them
An admin search picker (emcees, judges) that opens with values already selected SHALL show a loading state until the names of those values have loaded, and SHALL never show a selected value's raw id.

#### Scenario: Opening a battle to update it
- **WHEN** an admin opens an existing battle in the edit drawer
- **THEN** the emcee picker shows a loading indicator and no `emc_…` ids, then shows the emcees' names once they load

#### Scenario: Names already known
- **WHEN** every selected value's name is already known (for example, picked from search results)
- **THEN** the picker shows the names right away with no loading state

#### Scenario: Name lookup fails
- **WHEN** loading a selected value's name fails
- **THEN** the picker leaves the loading state so the admin can still change the selection
