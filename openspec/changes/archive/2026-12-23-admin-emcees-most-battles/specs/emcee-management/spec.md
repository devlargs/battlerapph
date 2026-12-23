## MODIFIED Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, picture or number of battles, and show accolades, descriptions, other aliases, picture, each emcee's number of battles and their win–loss record. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

## ADDED Requirements

### Requirement: Most battles sort
The Emcees page SHALL offer a "Most battles" toggle that orders the list by number of battles, highest first, with ties ordered by alias A → Z, across all pages. It SHALL combine with the search and the Complete filter, and Clear filters SHALL turn it off.

#### Scenario: Most battles
- **WHEN** emcee A has 12 battles, emcee B has 30 and emcee C has none, and an admin turns on "Most battles"
- **THEN** the list shows B, then A, then C, with 30, 12 and 0 in the Battles column
