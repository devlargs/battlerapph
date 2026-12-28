# content-identity Specification Delta

## ADDED Requirements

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
