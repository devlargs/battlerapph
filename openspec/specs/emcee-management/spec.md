# emcee-management Specification

## Purpose
Defines how admins list, create, edit and delete emcees in the console.

## Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, picture or number of battles, and show accolades, descriptions, other aliases, picture, each emcee's number of battles and their win–loss record. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

### Requirement: Emcee form
The emcee form SHALL require an alias and offer first and last name, short and long description, accolades and other aliases (added with Enter, duplicates ignored), picture, Facebook, Instagram, Spotify, Twitter/X and YouTube links, and a Complete switch. Blank text fields SHALL be stored as empty.

#### Scenario: Missing alias
- **WHEN** an admin saves an emcee without an alias
- **THEN** the form does not save

### Requirement: Most battles sort
The Emcees page SHALL offer a "Most battles" toggle that orders the list by number of battles, highest first, with ties ordered by alias A → Z, across all pages. It SHALL combine with the search and the Complete filter, and Clear filters SHALL turn it off.

#### Scenario: Most battles
- **WHEN** emcee A has 12 battles, emcee B has 30 and emcee C has none, and an admin turns on "Most battles"
- **THEN** the list shows B, then A, then C, with 30, 12 and 0 in the Battles column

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

### Requirement: No picture filter
The Emcees page SHALL offer a "No picture" toggle in its Advanced filters panel that lists only emcees with neither a stored picture nor a picture source link. It SHALL combine with the search, the Complete filter and "Most battles", and Clear filters SHALL turn it off. Saving a picture for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No picture
- **WHEN** emcee A has a stored picture, emcee B has only a picture source link and emcee C has neither, and an admin turns on "No picture"
- **THEN** only emcee C is listed

#### Scenario: Adding a picture while filtered
- **WHEN** an admin with "No picture" on adds a picture to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: No first or last name filter
The Emcees page SHALL offer a "No First/Last Name" toggle in its Advanced filters panel that lists only emcees whose first name, last name or both are empty. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed first or last name for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: Missing names
- **WHEN** emcee A has a first and last name, emcee B has only a first name and emcee C has neither, and an admin turns on "No First/Last Name"
- **THEN** only emcees B and C are listed

#### Scenario: Adding the names while filtered
- **WHEN** an admin with "No First/Last Name" on fills in both names of a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: No socials filter
The Emcees page SHALL offer a "No Socials" toggle in its Advanced filters panel that lists only emcees with no Facebook, Instagram, Spotify, Twitter/X or YouTube link. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed social link for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No links at all
- **WHEN** emcee A has a Facebook link only and emcee B has no social links, and an admin turns on "No Socials"
- **THEN** only emcee B is listed

#### Scenario: Combined with missing names
- **WHEN** an admin turns on both "No First/Last Name" and "No Socials"
- **THEN** only emcees that miss a name and have no social links are listed, and the Advanced filters button shows the number 2

#### Scenario: Adding a link while filtered
- **WHEN** an admin with "No Socials" on adds an Instagram link to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it
