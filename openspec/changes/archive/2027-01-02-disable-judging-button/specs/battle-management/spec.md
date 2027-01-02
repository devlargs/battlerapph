## MODIFIED Requirements

### Requirement: Battle row buttons
Each row of the Battles page SHALL show its actions as buttons, without a menu, in a group named after its battle for assistive technology: Verses, Update, Judging, Publish or Unpublish, Feature and Delete. On a promo battle, Judging SHALL stay in place but be disabled and say why. Empty battles SHALL have no Publish or Unpublish. "Verses" SHALL be the only way to edit verses from the list. The row SHALL NOT offer marking the verses complete.

#### Scenario: One way to edit verses
- **WHEN** an admin clicks "Verses" on a battle
- **THEN** the verse editor page for that battle opens

#### Scenario: Battle in progress
- **WHEN** an admin looks at the row of a battle that is In Progress and not promo
- **THEN** it shows Verses, Update, Judging, Publish, Feature and Delete, and no "More"

#### Scenario: Empty promo battle
- **WHEN** an admin looks at the row of an Empty promo battle
- **THEN** it shows Judging disabled, and no Publish

#### Scenario: Buttons line up
- **WHEN** an admin compares the rows of a promo battle and a battle that is not promo, both In Progress
- **THEN** both show the same buttons in the same order, and only the promo battle's Judging is disabled

#### Scenario: Publishing from the row
- **WHEN** an admin clicks Publish
- **THEN** nothing is published until the admin confirms

#### Scenario: Narrow Actions column
- **WHEN** an admin has made the Actions column narrower than its buttons
- **THEN** the buttons continue on the next line and none is cut off
