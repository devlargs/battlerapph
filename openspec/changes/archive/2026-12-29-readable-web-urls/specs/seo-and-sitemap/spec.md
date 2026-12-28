# seo-and-sitemap Specification Delta

## MODIFIED Requirements

### Requirement: Filtered events lists
A page of `/events` with a league, with or without a year, or with a sort other than "Newest first", SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: League filter
- **WHEN** a search engine opens `/events?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

#### Scenario: Other sort
- **WHEN** a search engine opens `/events?sort=name_asc`
- **THEN** the page is marked `noindex, follow` and its canonical address is `/events?sort=name_asc`

#### Scenario: Year of one league
- **WHEN** a search engine opens `/events?league=motus&year=2022`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps both the league and the year

### Requirement: League-filtered battle and emcee lists
A page of `/battles` or `/emcees` with a league SHALL name its own address as canonical and be marked `noindex, follow`.

#### Scenario: Battles of a league
- **WHEN** a search engine opens `/battles?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

#### Scenario: Emcees of a league
- **WHEN** a search engine opens `/emcees?league=motus`
- **THEN** the page is marked `noindex, follow` and its canonical address keeps `league=motus`

### Requirement: Links use the slug address
On every page, a link to a battle, emcee, event, venue, tournament or league that has a slug SHALL use its slug address, never its id address, whether the link is in the page as first served or appears later. A link or an address the site builds that filters a list by league SHALL name the league by its slug.

#### Scenario: Battle list links
- **WHEN** a crawler reads `/battles`
- **THEN** no link's path contains the id of an emcee or event that has a slug

#### Scenario: Record without a slug
- **WHEN** a listed battle's emcee has no slug
- **THEN** the link uses the emcee's id

#### Scenario: Filtered lists linked from a league page
- **WHEN** a crawler reads `/leagues/motus`
- **THEN** its links to the league's events, battles, emcees and tournaments end in `?league=motus`
