# Spec Delta

## ADDED Requirements

### Requirement: Emcees by letter
`/emcees?letter=<a to z>` SHALL list only the emcees whose alias starts with that letter, ignoring case, in alias order, 24 per page. `/emcees?letter=other` SHALL list those whose alias starts with anything else. `letter` SHALL reset the query and the sort, so each letter has one address; any other value SHALL be ignored.

#### Scenario: Letter page
- **WHEN** a visitor opens `/emcees?letter=t` and 17 aliases start with T
- **THEN** those 17 emcees are listed and T is marked as current

#### Scenario: Digits and symbols
- **WHEN** a visitor picks "#"
- **THEN** the address is `/emcees?letter=other` and "$tep G" and "3rdy" are listed

### Requirement: Letter links
The emcee directory SHALL link to every letter that has emcees and to the whole list, mark the current one, and hide these links while a filter query is active. Typing in the filter box or picking a sort on a letter page SHALL return to the whole list.

#### Scenario: Letter without emcees
- **WHEN** no alias starts with Q
- **THEN** no link to Q is shown

#### Scenario: Searching from a letter page
- **WHEN** a visitor on `/emcees?letter=a` types "loonie" in the filter box
- **THEN** the address becomes `/emcees?q=loonie` and every emcee is searched

#### Scenario: Three clicks
- **WHEN** a visitor starts at `/emcees`
- **THEN** every emcee's profile is at most 3 clicks away through links in the page

## MODIFIED Requirements

### Requirement: Emcee directory
`/emcees` SHALL list emcees 24 per page, read `q`, `page` and `sort` (`alias_asc` "A → Z" by default, `alias_desc` "Z → A", or `views_desc` "Most viewed") from the URL, and filter by the filter box after 300 ms. "Most viewed" SHALL order emcees by the total YouTube views of all their battles, highest first, with ties and emcees without battles ordered by alias A → Z. With a filter query, match rank SHALL come before the chosen sort. The sort choices SHALL be links.

#### Scenario: Reverse order
- **WHEN** a visitor picks "Z → A"
- **THEN** emcees are listed by alias in reverse alphabetical order

#### Scenario: Most viewed
- **WHEN** a visitor picks "Most viewed" and emcee A's battles total 30,000,000 views while emcee B's total 5,000,000
- **THEN** emcee A is listed before emcee B and the URL carries `sort=views_desc`

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the emcee is ranked by 25,819,227 views

#### Scenario: No battles
- **WHEN** two emcees have no battles
- **THEN** they are listed after every emcee with views, in alias order

### Requirement: Directory cards
Each emcee card SHALL show picture, alias with the query highlighted, the emcee's total YouTube views across all their battles (a battle uploaded in parts counted once with all its parts' views, the same total as the profile), their FlipTop 1v1 record in words, labelled as such ("12 wins, 5 losses", or "No FlipTop 1v1 results" when they have none), their number of battles, their hometown when recorded, and links to their Twitter/X, Instagram and YouTube when present. The record and number of battles SHALL match the profile. The social links SHALL ask search engines not to follow them. A card SHALL NOT show the emcee's description. With no results the list SHALL say "No emcees match" the query.

#### Scenario: No match
- **WHEN** the filter matches no emcee
- **THEN** the empty message is shown

#### Scenario: Total views on the card
- **WHEN** an emcee's battles total 25,819,227 views
- **THEN** their card shows "25.8M views", whichever sort is chosen

#### Scenario: Emcee without battles
- **WHEN** an emcee has no battles
- **THEN** their card shows "0 views"

#### Scenario: No description on the card
- **WHEN** an emcee has a short description
- **THEN** their card does not show it, and their profile still shows their bio

#### Scenario: Record on the card
- **WHEN** an emcee has 12 wins and 5 losses in FlipTop one-on-one battles and 20 battles in all
- **THEN** the server's HTML for their card reads "12 wins, 5 losses", "FlipTop 1v1" and "20 battles"

#### Scenario: Only team battles
- **WHEN** an emcee's only decided battles are team battles
- **THEN** their card reads "No FlipTop 1v1 results"

#### Scenario: Hometown
- **WHEN** an emcee has no hometown recorded
- **THEN** their card shows no hometown line
