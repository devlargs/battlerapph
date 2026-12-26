## MODIFIED Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, picture or number of battles, and show accolades, descriptions, other aliases, picture, each emcee's number of battles and their win–loss record. The record SHALL be shown as "<wins>-<losses>" on one line in the normal text colour. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

#### Scenario: Record
- **WHEN** an emcee has 31 wins and 9 losses
- **THEN** their Record column shows "31-9"
