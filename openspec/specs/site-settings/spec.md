# site-settings Specification

## Purpose
Defines the editable site texts: privacy policy, terms and conditions, copyright disclaimer and about.

## Requirements

### Requirement: Four fixed texts
There SHALL be exactly one setting each for Privacy Policy, Terms and Conditions, Copyright Disclaimer and About; admins SHALL be able to view and edit them but not add or remove settings.

#### Scenario: Settings list
- **WHEN** an admin opens Site Settings
- **THEN** the four texts are listed, each with view and edit only

### Requirement: Rich-text editing
Admins SHALL edit a setting's content with headings, bold, italic, underline, strike-through, lists and links, and saving SHALL confirm "Site setting updated successfully".

#### Scenario: Saving the about text
- **WHEN** an admin edits About and saves
- **THEN** the new text is stored and the confirmation is shown
