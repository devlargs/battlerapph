# Spec Delta

## ADDED Requirements

### Requirement: Province search in the location form
The Province field of the location form SHALL narrow its list as the admin types to provinces whose name contains the text, ignoring case, and SHALL say so when none does. Enter SHALL pick the first match. Text that was not picked from the list SHALL NOT be saved as the province, and the form SHALL NOT save without a province.

#### Scenario: Finding a province
- **WHEN** an admin types "manila" in the Province field and presses Enter
- **THEN** Metro Manila is selected

#### Scenario: No match
- **WHEN** an admin types text that no province contains
- **THEN** the list says that no province was found

#### Scenario: Saving without picking
- **WHEN** an admin types text that matches no province and submits the form
- **THEN** the form asks for a province and does not save
