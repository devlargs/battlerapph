## MODIFIED Requirements

### Requirement: Reppins and techniques
The Reppin page SHALL edit a required name and a picture; the Techniques page SHALL edit a required name and an optional description of at most 500 characters, which the trivia page shows to explain the figure of speech. Both SHALL search and sort by name.

#### Scenario: Technique without a name
- **WHEN** an admin saves a technique with no name
- **THEN** the form does not save

#### Scenario: Technique description too long
- **WHEN** an admin saves a technique description longer than 500 characters
- **THEN** nothing is saved
