# emcee-management Specification

## Purpose
Defines how admins list, create, edit and delete emcees in the console.

## Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name or picture, and show accolades, descriptions, other aliases, picture and each emcee's win–loss record.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

### Requirement: Emcee form
The emcee form SHALL require an alias and offer first and last name, short and long description, accolades and other aliases (added with Enter, duplicates ignored), picture, Facebook, Instagram, Spotify, Twitter/X and YouTube links, and a Complete switch. Blank text fields SHALL be stored as empty.

#### Scenario: Missing alias
- **WHEN** an admin saves an emcee without an alias
- **THEN** the form does not save
