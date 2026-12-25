## MODIFIED Requirements

### Requirement: Crawlable list pages
Server requests for `/battles`, `/emcees` and `/events` SHALL answer 200 without a redirect when the address carries no search settings or only non-default ones. Search settings equal to their default (empty `q`, `page` 1, the default `sort`, empty filters) SHALL be left out of the address; an address that spells them out SHALL be redirected once to the address without them, keeping every non-default setting. Cached copies of a page SHALL NOT be shared between addresses that differ in a search setting the page reads.

#### Scenario: Bare list address
- **WHEN** a crawler requests `/emcees` from the server
- **THEN** it receives the page with status 200 and no redirect

#### Scenario: Pagination survives
- **WHEN** a crawler requests `/battles?page=2`
- **THEN** it receives page 2 with status 200 and the address still has `page=2`

#### Scenario: Spelled-out defaults are cleaned
- **WHEN** a crawler requests `/battles?q=&page=1&sort=highest_viewed&league=&event=`
- **THEN** it is redirected once to `/battles`, which answers 200

#### Scenario: Changing a setting back to its default
- **WHEN** a visitor on `/events?sort=name_asc` picks "Newest first"
- **THEN** the address becomes `/events`

#### Scenario: Query strings are cached separately
- **WHEN** `/battles?page=2` is cached and then `/battles?page=3` is requested
- **THEN** the response is page 3, not the cached page 2

## ADDED Requirements

### Requirement: Unread address settings share a cached page
Names in the query string that a battle, emcee, event, venue, tournament or league page does not read, such as `fbclid` and `utm_source`, SHALL NOT create a separate cached copy of the page. They SHALL stay in the visitor's address, including when an old address redirects to the current one, so visit statistics can read them.

#### Scenario: Two Facebook links to one battle
- **WHEN** `/battles/damsa-vs-towpher` is cached and is then requested with two different `fbclid` values
- **THEN** both requests are answered from the cached copy

#### Scenario: Campaign name beside a page number
- **WHEN** a visitor opens `/battles?page=3&utm_source=facebook`
- **THEN** they get page 3, from the same cached copy as `/battles?page=3`

#### Scenario: Campaign link to an old address
- **WHEN** a visitor opens a battle by its id with `?fbclid=abc` and the battle has a slug
- **THEN** they are redirected to the slug address with `fbclid=abc` still in it
