# Spec Delta

## MODIFIED Requirements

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
