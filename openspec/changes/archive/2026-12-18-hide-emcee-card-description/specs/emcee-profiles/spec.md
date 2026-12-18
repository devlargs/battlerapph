# Spec Delta

## MODIFIED Requirements

### Requirement: Directory cards
Each emcee card SHALL show picture, alias with the query highlighted, the emcee's total YouTube views across all their battles (a battle uploaded in parts counted once with all its parts' views, the same total as the profile), and links to their Twitter/X, Instagram and YouTube when present. A card SHALL NOT show the emcee's description. With no results the list SHALL say "No emcees match" the query.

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
