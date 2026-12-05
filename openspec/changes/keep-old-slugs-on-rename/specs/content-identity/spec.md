## MODIFIED Requirements

### Requirement: Lookup by id or slug
Public detail lookups for battles, emcees, events and locations SHALL accept the record id, its current slug or any of its former slugs, matched exactly in that order of preference, and return nothing when none matches.

#### Scenario: Emcee by slug
- **WHEN** the emcee detail is requested with the emcee's slug
- **THEN** the same emcee is returned as when requested by id

#### Scenario: Unknown handle
- **WHEN** a detail is requested with a value that is neither an id nor a current or former slug
- **THEN** no record is returned

#### Scenario: Former slug taken by another record
- **WHEN** a record's former slug is now the current slug of a different record
- **THEN** the lookup returns the record whose current slug it is

## ADDED Requirements

### Requirement: Former slugs are kept
When a record's slug changes, the system SHALL keep the previous slug as a former slug of that record. If the record is renamed back to a former slug, that slug SHALL become current again.

#### Scenario: Renamed emcee
- **WHEN** the emcee with slug `old-alias` is renamed so its slug becomes `new-alias`
- **THEN** looking up `old-alias` returns that emcee

### Requirement: Former addresses redirect
A public battle, emcee, event or location page opened with a former slug SHALL redirect permanently to the same page under the current slug, keeping the rest of the address.

#### Scenario: Old battle link with a timestamp
- **WHEN** a visitor opens `/battles/old-name/watch?t=90` after the battle was renamed to `new-name`
- **THEN** they are redirected to `/battles/new-name/watch?t=90`

#### Scenario: Address by id
- **WHEN** a visitor opens a battle page by its id
- **THEN** the page is shown without a redirect
