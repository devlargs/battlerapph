# seo-and-sitemap Delta

## ADDED Requirements

### Requirement: Opponents in the emcee search snippet
An emcee page's description SHALL name up to 3 of the emcee's opponents before the record ("Battled <A>, <B> & <C>."), leaving out opponents it already names. Opponents SHALL follow the battle history's opponent rules and be ordered by most battles, then most one-on-one battles, then latest battle, then alias. Fewer or none SHALL be named when the description would otherwise pass 300 characters.

#### Scenario: Opponents in the description
- **WHEN** a search engine reads the page of an emcee who battled Sinio three times and Loonie, Apekz and Zaito once each, most recently Loonie, then Apekz
- **THEN** the description contains "Battled Sinio, Loonie & Apekz."

#### Scenario: Royal Rumble after a one-on-one
- **WHEN** an emcee's battles are one 1v1 against Emcee B and a later Royal Rumble with ten others
- **THEN** Emcee B is the first opponent named

#### Scenario: Opponent already named
- **WHEN** an emcee with no description has one battle, against Loonie, and the description already says "Latest: vs Loonie"
- **THEN** Loonie is not named a second time

#### Scenario: Long description
- **WHEN** naming 3 opponents would push the description past 300 characters
- **THEN** fewer opponents are named and the record is not cut off
