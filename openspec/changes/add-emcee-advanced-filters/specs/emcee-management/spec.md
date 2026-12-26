## ADDED Requirements

### Requirement: No first or last name filter
The Emcees page SHALL offer a "No First/Last Name" toggle in its Advanced filters panel that lists only emcees whose first name, last name or both are empty. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed first or last name for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: Missing names
- **WHEN** emcee A has a first and last name, emcee B has only a first name and emcee C has neither, and an admin turns on "No First/Last Name"
- **THEN** only emcees B and C are listed

#### Scenario: Adding the names while filtered
- **WHEN** an admin with "No First/Last Name" on fills in both names of a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: No socials filter
The Emcees page SHALL offer a "No Socials" toggle in its Advanced filters panel that lists only emcees with no Facebook, Instagram, Spotify, Twitter/X or YouTube link. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed social link for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No links at all
- **WHEN** emcee A has a Facebook link only and emcee B has no social links, and an admin turns on "No Socials"
- **THEN** only emcee B is listed

#### Scenario: Combined with missing names
- **WHEN** an admin turns on both "No First/Last Name" and "No Socials"
- **THEN** only emcees that miss a name and have no social links are listed, and the Advanced filters button shows the number 2

#### Scenario: Adding a link while filtered
- **WHEN** an admin with "No Socials" on adds an Instagram link to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it
