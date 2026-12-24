## ADDED Requirements

### Requirement: Suggesting a tournament correction

The tournament page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Tournament name", "League", "Format", "Bracket size", "Commenced", "Dates", "Status", "Champion", "Picture", "Bracket" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. While results are hidden, the form SHALL list the champion as "Hidden" and the bracket as "Results hidden". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending tournament feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Tournament · Facts" and link to the tournament.

#### Scenario: Reporting a wrong champion

- **WHEN** a signed-in fan opens "Suggest a correction" on a tournament page, picks "Champion", writes "Batas won the final" and sends it
- **THEN** a pending tournament feedback item with field `facts` and content "Champion: Batas won the final" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Bracket size" on a 16-entrant tournament
- **THEN** the form shows "16 entrants" as what is listed now

#### Scenario: Results hidden

- **WHEN** a visitor with Hide results on opens the form and picks "Champion"
- **THEN** the form shows "Hidden" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending a tournament correction
- **THEN** the item reads "Tournament · Facts" with the tournament's name, linking to the tournament page
