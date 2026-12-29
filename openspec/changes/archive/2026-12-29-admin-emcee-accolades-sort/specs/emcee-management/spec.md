# Spec Delta

## MODIFIED Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, number of accolades, picture, number of battles or total views, and show accolades, descriptions, other aliases, picture, each emcee's number of battles, total views and their win–loss record. The record SHALL be shown as "<wins>-<losses>" on one line in the normal text colour. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

#### Scenario: Record
- **WHEN** an emcee has 31 wins and 9 losses
- **THEN** their Record column shows "31-9"

#### Scenario: Sorting by the Accolades header
- **WHEN** an admin clicks the Accolades column header, then clicks it again
- **THEN** the list is ordered by number of accolades, and the second click reverses the direction

## ADDED Requirements

### Requirement: Most accolades sort
The Emcees page SHALL offer a "Most accolades" toggle in its Advanced filters panel that orders the list by how many accolades each emcee has, highest first, with ties ordered by alias A → Z, across all pages, and returns to page 1. Every accolade SHALL count as one, whatever it is for.

#### Scenario: Most accolades
- **WHEN** emcee A has 1 accolade, emcee B has 3 and emcee C has none, and an admin turns on "Most accolades"
- **THEN** the list shows B, then A, then C

#### Scenario: Same number of accolades
- **WHEN** two emcees have 2 accolades each and "Most accolades" is on
- **THEN** they are listed by alias A → Z

#### Scenario: Accolades edited
- **WHEN** an admin adds an accolade to a listed emcee while the list is ordered by accolades
- **THEN** the list is fetched again in the new order

### Requirement: Most accolades with other filters
The "Most accolades" toggle SHALL combine with the search, the Complete filter and the panel's other filters, and Clear filters SHALL turn it off. Only one of "Most accolades", "Most battles" and "Most viewed" SHALL be on at a time.

#### Scenario: Switching from Most battles
- **WHEN** an admin with "Most battles" on turns on "Most accolades"
- **THEN** "Most battles" is off and the list is ordered by number of accolades
