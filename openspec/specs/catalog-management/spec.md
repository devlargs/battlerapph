# catalog-management Specification

## Purpose
Defines how admins manage the supporting records: leagues, locations, founders, reppins and techniques.

## Requirements

### Requirement: Leagues
The Leagues page SHALL search by name, filter by completeness, and edit name (required), about, Facebook, Twitter, Instagram, website and picture links (each must be a valid URL, else "Invalid URL"), ordered founders, and a Complete switch.

#### Scenario: Invalid website
- **WHEN** an admin enters a website that is not a URL
- **THEN** the form shows "Invalid URL" and does not save

### Requirement: Locations
The Locations page SHALL search by name, filter by completeness, show a map preview, and edit name, address, map link (a pasted map embed snippet is reduced to its link), phone, email, province (required), picture and Complete. The region SHALL be set from the province.

#### Scenario: Pasting a map snippet
- **WHEN** an admin pastes a full map embed snippet into the map field
- **THEN** only its link is kept

### Requirement: Founders
The Founders page SHALL search by alias, sort by alias, first or last name, and edit alias (required), names, picture and Facebook, Instagram, Twitter and website links.

#### Scenario: New founder
- **WHEN** an admin saves a founder with an alias
- **THEN** the founder appears in the list

### Requirement: Reppins and techniques
The Reppin page SHALL edit a required name and a picture; the Techniques page SHALL edit a required name. Both SHALL search and sort by name.

#### Scenario: Technique without a name
- **WHEN** an admin saves a technique with no name
- **THEN** the form does not save

### Requirement: Emcee and league links
Saving an emcee's reppins and techniques, or a league's founders, SHALL replace the whole list in the given order in one step.

#### Scenario: Reordering founders
- **WHEN** an admin reorders a league's founders and saves
- **THEN** the founders are stored in the new order
