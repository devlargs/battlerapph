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
Public detail lookups for battles, emcees, events and locations SHALL accept either the record id or its slug, matched exactly, and return nothing when neither matches.

#### Scenario: Emcee by slug
- **WHEN** the emcee detail is requested with the emcee's slug
- **THEN** the same emcee is returned as when requested by id

#### Scenario: Unknown handle
- **WHEN** a detail is requested with a value that is neither an id nor a slug
- **THEN** no record is returned
