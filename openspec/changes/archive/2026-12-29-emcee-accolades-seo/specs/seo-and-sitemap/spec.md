# Spec Delta

## ADDED Requirements

### Requirement: Accolades in the emcee search snippet
An emcee page's description SHALL name up to 3 of the emcee's accolades without emoji ("Accolades: <A>, <B>, <C>.") after the real name and before the opponents, leaving out those it already names. Championships SHALL come first, then accolades that are not a tournament placing, then finalist and semi-finalist placings, each in stored order. Fewer or none SHALL be named when the description would otherwise pass 300 characters.

#### Scenario: Champion
- **WHEN** a search engine reads the page of Loonie, whose accolades are "🥉 Dos Por Dos Semi-Finalist" and "🏆 Isabuhay 2016 Champion"
- **THEN** the description contains "Accolades: Isabuhay 2016 Champion, Dos Por Dos Semi-Finalist."

#### Scenario: Accolade typed by hand
- **WHEN** an emcee has a semi-finalist placing, a finalist placing and "👀 Most Viewed Battle Rapper in the World"
- **THEN** the description names "Most Viewed Battle Rapper in the World" first

#### Scenario: Long description with accolades
- **WHEN** naming every accolade would push the description past 300 characters
- **THEN** fewer accolades are named and the record is not cut off

#### Scenario: No accolades in the description
- **WHEN** a search engine reads the page of an emcee with no accolades
- **THEN** the description does not mention accolades

### Requirement: Accolades in the emcee structured data
The person in an emcee page's structured data SHALL list every accolade the page shows as an award, in stored order and without emoji. An emcee with no accolades SHALL have no awards.

#### Scenario: Awards
- **WHEN** a search engine reads the page of an emcee with the accolades "🥉 Dos Por Dos Semi-Finalist" and "🏆 Isabuhay 2016 Champion"
- **THEN** the person's awards are "Dos Por Dos Semi-Finalist" and "Isabuhay 2016 Champion"
