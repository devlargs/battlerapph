# Spec Delta

## MODIFIED Requirements

### Requirement: Directory cards
Each emcee card SHALL show picture, alias, short description with the query highlighted, and links to their Twitter/X, Instagram and YouTube when present. Clicking anywhere on a card SHALL open that emcee's profile, except its social links, which SHALL open only their own link. With no results the list SHALL say "No emcees match" the query.

#### Scenario: No match
- **WHEN** the filter matches no emcee
- **THEN** the empty message is shown

#### Scenario: Whole card opens the profile
- **WHEN** a visitor clicks an emcee card's picture, description or empty space
- **THEN** that emcee's profile opens

#### Scenario: Social link on a card
- **WHEN** a visitor clicks the Instagram button on an emcee card
- **THEN** the emcee's Instagram opens in a new tab and the profile does not open
