# Spec Delta

## ADDED Requirements

### Requirement: League founders
The league page SHALL show the league's founders in the order set in the admin, each with their alias, picture, real name and social links. The alias of a founder linked to an emcee SHALL link to the emcee's page, and their picture SHALL be the emcee's when there is one. The founders SHALL be in the page as first served.

#### Scenario: Founder who is an emcee
- **WHEN** a visitor opens the page of a league whose founder is linked to an emcee
- **THEN** under the heading "Founder" the page shows the founder with the emcee's picture, and their name opens the emcee's page

#### Scenario: Founder who is not an emcee
- **WHEN** a league's founder is not linked to an emcee
- **THEN** the page shows their name as plain text

#### Scenario: Several founders
- **WHEN** a league has two founders
- **THEN** the heading reads "Founders" and both are shown

#### Scenario: Founder with few details
- **WHEN** a founder has no picture, real name or social links
- **THEN** a neutral placeholder stands in for the picture and the other details are left out

#### Scenario: League without founders
- **WHEN** a league has no founders
- **THEN** the page has no founder heading

### Requirement: Founders in structured data
The organisation a league page describes SHALL name each founder as a person with, when known, their picture, their social links and the address of their emcee page.

#### Scenario: Founder in search
- **WHEN** a search engine reads the page of a league whose founder is linked to an emcee
- **THEN** the organisation's founder carries the address of that emcee's page
