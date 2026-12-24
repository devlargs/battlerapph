# Spec Delta

## ADDED Requirements

### Requirement: Links use the slug address
On the home page, the battle list, the event list and league pages, every link in the page as first served to a battle, emcee, event, venue or league that has a slug SHALL use its slug address, never its id address.

#### Scenario: Battle list links
- **WHEN** a crawler reads `/battles`
- **THEN** no link's path contains the id of an emcee or event that has a slug

#### Scenario: Record without a slug
- **WHEN** a listed battle's emcee has no slug
- **THEN** the link uses the emcee's id
