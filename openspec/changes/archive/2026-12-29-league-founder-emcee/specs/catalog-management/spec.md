# Spec Delta

## MODIFIED Requirements

### Requirement: Founders
The Founders page SHALL search by alias, sort by alias, first or last name, and edit alias (required), names, picture, Facebook, Instagram, Twitter and website links, and an optional emcee the founder is. The list SHALL show the linked emcee. An emcee SHALL be linked to at most one founder. Deleting a linked emcee SHALL keep the founder, without a link.

#### Scenario: New founder
- **WHEN** an admin saves a founder with an alias
- **THEN** the founder appears in the list

#### Scenario: Linking an emcee
- **WHEN** an admin picks an emcee in the founder form and saves
- **THEN** the founder's row shows that emcee

#### Scenario: Removing the link
- **WHEN** an admin clears the emcee in the founder form and saves
- **THEN** the founder is no longer linked to an emcee

#### Scenario: Emcee already linked
- **WHEN** an admin picks an emcee who is linked to another founder and saves
- **THEN** nothing is saved and a message says the emcee is already linked to another founder
