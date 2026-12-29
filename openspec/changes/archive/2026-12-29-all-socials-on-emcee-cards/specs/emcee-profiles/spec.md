# Spec Delta

## MODIFIED Requirements

### Requirement: Directory cards
Each emcee card SHALL show picture, alias with the query highlighted, the emcee's total YouTube views across all their battles (a battle uploaded in parts counted once with all its parts' views, the same total as the profile), their FlipTop 1v1 record in words, labelled as such ("12 wins, 5 losses", or "No FlipTop 1v1 results" when they have none), their number of battles, their hometown when recorded, and links to each of Facebook, Instagram, Twitter, YouTube and Spotify that the archive holds for them, the same ones in the same order as on the profile. The links SHALL fit the card on screens from 320px wide, wrapping to a second row on phones when needed and staying on one row on wider screens. The record and number of battles SHALL match the profile. The social links SHALL open as `social-links` defines and SHALL ask search engines not to follow them. A card SHALL NOT show the emcee's description. With no results the list SHALL say "No emcees match" the query.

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

#### Scenario: Every held social link on the card
- **WHEN** the archive holds all five social links of an emcee
- **THEN** their card shows all five, and an emcee with only an Instagram link shows only that one
