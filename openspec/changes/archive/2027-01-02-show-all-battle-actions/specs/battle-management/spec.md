## REMOVED Requirements

### Requirement: Battle row actions
**Reason**: The "More" menu hid common actions; every action is now a button in the row.
**Migration**: See "Battle row buttons". Marking the verses complete is in the verse editor (`verse-editing`, "Marking verses complete").

## ADDED Requirements

### Requirement: Battle row buttons
Each row of the Battles page SHALL show all its actions as buttons, without a menu, in a group named after its battle for assistive technology: Verses, Update, Judging, Publish or Unpublish, Feature and Delete. Judging SHALL be left out for promo battles, and Publish and Unpublish for Empty ones. "Verses" SHALL be the only way to edit a battle's verses from the list. The row SHALL NOT offer marking the verses complete.

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Verses" on a battle
- **THEN** the verse editor page for that battle opens

#### Scenario: Battle in progress
- **WHEN** an admin looks at the row of a battle that is In Progress and not promo
- **THEN** it shows Verses, Update, Judging, Publish, Feature and Delete, and no "More"

#### Scenario: Empty promo battle
- **WHEN** an admin looks at the row of an Empty promo battle
- **THEN** it shows neither Judging nor Publish

#### Scenario: Publishing from the row
- **WHEN** an admin clicks Publish
- **THEN** nothing is published until the admin confirms

#### Scenario: Narrow Actions column
- **WHEN** an admin has made the Actions column narrower than its buttons
- **THEN** the buttons continue on the next line and none is cut off

### Requirement: Battle row button colours
Each action of a battle's row SHALL have its own colour: Verses blue, Update yellow, Judging cyan, Publish green, Unpublish gray, Feature purple and Delete red.

#### Scenario: Telling actions apart
- **WHEN** an admin looks at the row of a battle in progress
- **THEN** Publish is green, Feature is purple, Delete is red, and no two actions share a colour
