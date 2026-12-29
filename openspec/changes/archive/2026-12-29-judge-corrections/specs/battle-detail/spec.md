## ADDED Requirements

### Requirement: Suggesting a judges correction
The judges' tab of a battle that is not promo SHALL offer "Suggest a correction", with or without recorded judges. Its form SHALL let the visitor pick "A missing judge", any listed judge or "Something else about the judges", and describe the fix in free text of 1 to 1,000 characters. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `facts` whose content starts with the choice.

#### Scenario: No judges recorded
- **WHEN** a signed-in fan opens "Suggest a correction" on a battle without judges, writes "Batas voted for Loonie" and sends it
- **THEN** a pending battle feedback item with field `facts` and content "A missing judge: Batas voted for Loonie" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Wrong vote
- **WHEN** a fan picks the listed judge Batas
- **THEN** the form shows who Batas voted for and the comment as listed now, and the sent content starts with "Judge Batas: "

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Promo battle
- **WHEN** a visitor opens the judges' tab of a promo battle
- **THEN** no "Suggest a correction" is offered there

#### Scenario: Community tab
- **WHEN** the Community tab is open
- **THEN** the judges' "Suggest a correction" is not shown

### Requirement: Judges correction keeps hidden results hidden
While the page hides results, the judges correction form SHALL show "Hidden" as what is listed now for a judge, not their vote or comment.

#### Scenario: Results hidden
- **WHEN** results are hidden and the fan picks a listed judge
- **THEN** the form shows "Hidden" and no vote or comment
