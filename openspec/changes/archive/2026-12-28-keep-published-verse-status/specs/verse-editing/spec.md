# Spec Delta

## MODIFIED Requirements

### Requirement: Publishing
Admins SHALL be able to publish a battle that has lines (status Published) and unpublish it (status In Progress), each after confirmation. Saving lines SHALL keep a Published battle Published and set any other battle to In Progress; saving no lines SHALL set the status to Empty. Accepting a verse from feedback SHALL follow the same rule.

#### Scenario: Publishing
- **WHEN** an admin publishes a battle and confirms
- **THEN** its status becomes Published

#### Scenario: Saving lines
- **WHEN** lines are saved for a battle that is Empty or In Progress
- **THEN** its status becomes In Progress

#### Scenario: Editing a published battle
- **WHEN** an admin edits the lines of a Published battle and saves
- **THEN** its status stays Published and the website does not mark its lyrics as a draft

#### Scenario: Removing every line of a published battle
- **WHEN** an admin saves a Published battle with no lines left
- **THEN** its status becomes Empty

#### Scenario: Accepting a verse for a published battle
- **WHEN** an admin accepts a verse from feedback on a Published battle
- **THEN** its status stays Published
