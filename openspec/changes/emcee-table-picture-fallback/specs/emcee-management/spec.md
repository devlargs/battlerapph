# Spec Delta

## ADDED Requirements

### Requirement: Emcee list picture
The Emcees page SHALL show each emcee's stored picture, SHALL show the picture at their source link when there is no stored one, and SHALL leave the cell empty only when they have neither.

#### Scenario: Only a source link
- **WHEN** an emcee has a picture source link and no stored picture
- **THEN** their Image cell shows the picture at the source link

#### Scenario: Stored picture and source link
- **WHEN** an emcee has both a stored picture and a source link
- **THEN** their Image cell shows the stored picture

#### Scenario: No picture
- **WHEN** an emcee has neither
- **THEN** their Image cell is empty
