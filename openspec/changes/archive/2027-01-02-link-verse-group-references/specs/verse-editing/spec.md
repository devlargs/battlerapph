## ADDED Requirements

### Requirement: Finding a verse group to reference
The target verse group list of a reference SHALL show the verse groups of every battle as soon as it opens, without typing. Typing SHALL keep the groups whose name, emcee and battle name together contain every typed word, in any order, ignoring capitals and punctuation. A group of another battle SHALL be listed with its battle's name.

#### Scenario: Opening the list
- **WHEN** an admin chooses "Verse group" for a highlight and opens the list without typing
- **THEN** "Mhot vs Onaks · 12 month bars" is listed

#### Scenario: Punctuation differs
- **WHEN** the admin types "12-month-bars"
- **THEN** "Mhot vs Onaks · 12 month bars" is found

#### Scenario: Searching by battle
- **WHEN** the admin types "bars mhot"
- **THEN** "Mhot vs Onaks · 12 month bars" is found

### Requirement: Referenced verse groups are named
Wherever the editor shows a reference to a verse group, it SHALL show the group's name, with its battle when it is in another battle, and not its id.

#### Scenario: Highlight chip of another battle's group
- **WHEN** a highlight on "buwan" references the group "12 month bars" of Mhot vs Onaks
- **THEN** its chip reads "buwan · Mhot vs Onaks · 12 month bars", also after the page is reloaded
