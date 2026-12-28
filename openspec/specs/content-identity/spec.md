# content-identity Specification

## Purpose
Defines how content records are identified and addressed (ids and slugs), so links from the old system and readable URLs keep working.

## Requirements

### Requirement: Prefixed record ids
Each new content record SHALL get an id of the form `<prefix>_<uuid>`, where the prefix names the record type (for example `btl` battles, `emc` emcees, `evt` events, `leg` leagues, `loc` locations).

#### Scenario: New league id
- **WHEN** a league is created without an id
- **THEN** its id starts with `leg_`

### Requirement: Slugs derived from names
Emcees and founders SHALL get a slug from their alias; leagues, locations, events, reppins, techniques, judges and battles from their name. A slug is the lowercased source with each run of characters other than a-z and 0-9 replaced by one dash and leading/trailing dashes removed.

#### Scenario: League slug
- **WHEN** a league named "FlipTop Battle League" is created
- **THEN** its slug is `fliptop-battle-league`

### Requirement: Slug follows renames
When a record's name or alias changes, its slug SHALL be recomputed; when other fields change, the slug SHALL stay the same. A slug supplied on insert SHALL be kept.

#### Scenario: League renamed
- **WHEN** the league "FlipTop Battle League" is renamed "FlipTop"
- **THEN** its slug becomes `fliptop`

### Requirement: Unique names and slugs
Names (or aliases) and slugs SHALL be unique within each record type.

#### Scenario: Duplicate location name
- **WHEN** an admin creates a location with the same name as an existing one
- **THEN** the save fails with a duplicate-value error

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

### Requirement: Former slugs are kept
When a record's slug changes, the system SHALL keep the previous slug as a former slug of that record. If the record is renamed back to a former slug, that slug SHALL become current again.

#### Scenario: Renamed emcee
- **WHEN** the emcee with slug `old-alias` is renamed so its slug becomes `new-alias`
- **THEN** looking up `old-alias` returns that emcee

### Requirement: Former addresses redirect
A public battle, emcee, event, location, league or tournament page opened with a former slug, or with the record id when the record has a slug, SHALL redirect permanently (301) to the same page under the current slug, keeping the rest of the address. A record without a slug SHALL be shown at its id address.

#### Scenario: Old battle link with a timestamp
- **WHEN** a visitor opens `/battles/old-name/watch?t=90` after the battle was renamed to `new-name`
- **THEN** they are redirected to `/battles/new-name/watch?t=90`

#### Scenario: Address by id
- **WHEN** a visitor opens the page of the emcee with slug `abra` by the emcee's id
- **THEN** they are redirected with status 301 to `/emcees/abra`

#### Scenario: Address by id without a slug
- **WHEN** a visitor opens by id the page of a record that has no slug
- **THEN** the page is shown without a redirect

### Requirement: League filter addresses redirect
`/events`, `/battles`, `/emcees` and `/tournaments` opened with a `league` that is a league's former slug, or its id when the league has a slug, SHALL redirect permanently (301) to the same address with the current slug, keeping the other settings. A `league` that matches no league SHALL show an empty list.

#### Scenario: Filter by id
- **WHEN** a visitor opens `/events?league=<id of Motus>&year=2022`
- **THEN** they are redirected with status 301 to `/events` with `league=motus` and `year=2022`

#### Scenario: Filter by former slug
- **WHEN** a league's slug changed from `old-name` to `new-name` and a visitor opens `/battles?league=old-name`
- **THEN** they are redirected to `/battles?league=new-name`

#### Scenario: Unknown league
- **WHEN** a visitor opens `/emcees?league=nobody`
- **THEN** no emcee is listed and "Clear filter" is offered
