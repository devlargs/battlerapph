## ADDED Requirements

### Requirement: Suggesting a league correction
The league page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("League name", "Picture", "Description", "Website", "Facebook", "Instagram", "X", "Founders", "Events", "Battles", "Emcees", "Tournaments" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending league feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "League · Facts" and link to the league.

#### Scenario: Reporting a missing founder
- **WHEN** a signed-in fan opens "Suggest a correction" on a league page, picks "Founders", writes "Anygma founded it" and sends it
- **THEN** a pending league feedback item with field `facts` and content "Founders: Anygma founded it" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed
- **WHEN** the fan picks "Website" on a league without one
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings
- **WHEN** the fan opens "Your feedback" after sending a league correction
- **THEN** the item reads "League · Facts" with the league's name, linking to the league page
