# Spec Delta

## MODIFIED Requirements

### Requirement: League page
`/leagues/<slug or id>` SHALL show the league's name, picture, description, links to its website and social pages (only those the archive holds; the website opens in a new tab and the social pages open as `social-links` defines), and how many events, battles, emcees and tournaments the archive holds for it. A battle uploaded in parts SHALL count once, and an emcee SHALL count once however many battles they had. Its content SHALL be in the page as first served. A league that does not exist SHALL show the not-found page, and a former slug SHALL redirect permanently to the current one.

#### Scenario: Opening FlipTop
- **WHEN** a visitor opens `/leagues/fliptop`
- **THEN** the page answers 200 and shows FlipTop's description and its number of events, battles, emcees and tournaments

#### Scenario: Unknown league
- **WHEN** a visitor opens `/leagues/no-such-league`
- **THEN** the response is 404 with the not-found page

#### Scenario: Missing details
- **WHEN** a league has no description, picture or links
- **THEN** the page leaves them out without blank placeholders
