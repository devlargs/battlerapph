# feedback-and-contact Delta

## ADDED Requirements

### Requirement: Updating a line correction
The author of a pending line correction SHALL be able to replace its suggested text, under the same rules as sending one: not empty, at most 1,000 characters, different from the line, and only while the line still reads as it did when the correction was sent. The item SHALL stay pending with its place in the lists, and updating SHALL NOT count towards the feedback limits. Updating an item that is not pending, is not a line correction or belongs to someone else SHALL be refused and change nothing.

#### Scenario: Updating
- **WHEN** a user updates their pending correction
- **THEN** admins see the new text on the same pending item

#### Scenario: Reviewed item
- **WHEN** a user updates a correction that was approved, rejected or withdrawn
- **THEN** it is refused and the item is unchanged

#### Scenario: Someone else's correction
- **WHEN** a user tries to update another user's pending correction
- **THEN** it is refused and nothing changes

## MODIFIED Requirements

### Requirement: Approving a line correction
Approving a line correction SHALL, in one step, replace that line's text with the suggestion, remove that line's rhyme tags, count as a verse save (the battle's verse revision goes up by one), and mark the feedback approved. It SHALL be refused, changing nothing, when the line no longer exists or its text is no longer `original`, when the feedback is not pending, when its author changed the suggestion after the admin loaded it, or when the caller is not an admin.

#### Scenario: Approving
- **WHEN** an admin approves a pending correction of a line that still reads `original`
- **THEN** the line reads the suggestion on the site, its rhyme tags are gone and the feedback is approved

#### Scenario: Line changed before approval
- **WHEN** an admin approves a correction after the line was edited
- **THEN** the approval is refused, the line and the feedback are unchanged, and the admin is told the line has changed

#### Scenario: Non-admin
- **WHEN** a user with role `user` tries to approve a line correction
- **THEN** it is refused and nothing changes

#### Scenario: Suggestion changed before approval
- **WHEN** an admin approves a correction whose author changed the text after the admin opened it
- **THEN** the approval is refused, nothing changes, and the admin is told to reload to see the new text
