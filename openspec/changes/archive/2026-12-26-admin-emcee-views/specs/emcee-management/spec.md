# Spec Delta

## MODIFIED Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, picture, number of battles or total views, and show accolades, descriptions, other aliases, picture, each emcee's number of battles, total views and their win–loss record. The record SHALL be shown as "<wins>-<losses>" on one line in the normal text colour. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

#### Scenario: Record
- **WHEN** an emcee has 31 wins and 9 losses
- **THEN** their Record column shows "31-9"

## ADDED Requirements

### Requirement: Emcee total views
An emcee's total views on the Emcees page SHALL be the YouTube views of all their battles added up, promo battles included, counting every part of a battle uploaded in parts once. It SHALL be the same total the website shows, and SHALL be shown shortened, with the exact count on hover.

#### Scenario: Total views
- **WHEN** an emcee's battles have 4,321,321 YouTube views in total
- **THEN** their Views column shows "4.3m", and "4,321,321" on hover

#### Scenario: Views of a battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in two parts with 100 and 40 views
- **THEN** their Views column shows 140

#### Scenario: No battles
- **WHEN** an emcee has no battles
- **THEN** their Views column shows 0

### Requirement: Most viewed sort
The Emcees page SHALL offer a "Most viewed" toggle in its Advanced filters panel that orders the list by total views, highest first, with ties ordered by alias A → Z, across all pages, and returns to page 1. It SHALL combine with the search, the Complete filter and the panel's other filters, and Clear filters SHALL turn it off. "Most viewed" and "Most battles" both set the order, so turning one on SHALL turn the other off.

#### Scenario: Most viewed
- **WHEN** emcee A has 50 views, emcee B has 190 and emcee C has none, and an admin turns on "Most viewed"
- **THEN** the list shows B, then A, then C, from page 1

#### Scenario: Switching from Most battles
- **WHEN** an admin with "Most battles" on turns on "Most viewed"
- **THEN** "Most battles" is off and the list is ordered by views

#### Scenario: Sorting by a column
- **WHEN** an admin with "Most viewed" on sorts by another column
- **THEN** "Most viewed" is off
