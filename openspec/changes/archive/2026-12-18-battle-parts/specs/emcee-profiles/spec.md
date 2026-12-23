# Spec Delta

## ADDED Requirements

### Requirement: Battles uploaded in parts
The battle history SHALL list a battle uploaded in parts once, as its main battle, with views totalled across its parts. The profile's number of battles and total and average views SHALL count it once with those totalled views.

#### Scenario: Two-part battle
- **WHEN** the emcee's battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the history lists it once with 25,819,227 views and the profile counts it as one battle
