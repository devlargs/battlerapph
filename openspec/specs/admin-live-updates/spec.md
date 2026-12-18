# admin-live-updates Specification

## Purpose

Keeps admins working on battles and their verses aware of each other: changes saved by one admin reach the others live, and admins see who else has the same battle open.

## Requirements

### Requirement: Live battle changes
When an admin creates, edits or deletes a battle (details, participants, verses, judging, publish or completeness state), every other admin with the Battles or Verses page open SHALL see the change within a few seconds without reloading.

#### Scenario: Another admin edits a battle
- **WHEN** Admin A saves a battle's name while Admin B has the Battles list open with that battle on screen
- **THEN** Admin B's list shows the new name without a reload

#### Scenario: Another admin deletes a battle
- **WHEN** Admin A deletes a battle shown on Admin B's Verses list
- **THEN** the battle leaves Admin B's list

### Requirement: Notice of changes to an open battle
An admin who has a battle open in the battle drawer or the verse editor SHALL be told, with the other admin's username, when another admin saves that battle. In the verse editor, when the other admin saved verses, the notice SHALL say to reload before saving and offer a reload.

#### Scenario: Verses saved by someone else
- **WHEN** Admin B has a battle open in the verse editor and Admin A saves that battle's verses
- **THEN** Admin B sees that Admin A saved the verses and is asked to reload before saving

#### Scenario: Battle details saved by someone else
- **WHEN** Admin B has a battle open in the battle drawer and Admin A saves that battle
- **THEN** Admin B sees that Admin A updated the battle

### Requirement: Editing presence
Admins SHALL see who else has a battle open: the battle's row in the Battles and Verses lists SHALL show the usernames of other admins who have it open in the drawer or the verse editor, and the drawer and the verse editor SHALL show a notice naming them.

#### Scenario: Two admins open the same battle
- **WHEN** Admin A has a battle open in the verse editor and Admin B opens the same battle
- **THEN** Admin B sees a notice that Admin A is editing it, and Admin A sees that Admin B is

#### Scenario: Closing the battle
- **WHEN** Admin A closes the verse editor
- **THEN** Admin A's marker disappears from that battle's row for other admins

### Requirement: Admin-only live channel
Only signed-in admins SHALL be able to receive live battle changes or announce presence. The messages SHALL carry only the battle id, the kind of change, whether verses changed and the acting admin's id and username, never lyrics or other battle content. Changes not made by a signed-in user (such as the website's YouTube stats refresh) SHALL NOT be broadcast.

#### Scenario: A non-admin listens
- **WHEN** a signed-in non-admin user or an anonymous visitor subscribes to the live battle channel
- **THEN** they receive no messages and cannot send presence

#### Scenario: Stats refresh
- **WHEN** the website refreshes a battle's YouTube views
- **THEN** no live change is sent
