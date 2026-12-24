## ADDED Requirements

### Requirement: Suggesting a venue correction

The venue page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Venue name", "Region", "Province", "Address", "Picture", "Map", "Events held here" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending location feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Venue · Facts" and link to the venue.

#### Scenario: Reporting a wrong address

- **WHEN** a signed-in fan opens "Suggest a correction" on a venue page, picks "Address", writes "It moved to 12 Rizal St" and sends it
- **THEN** a pending location feedback item with field `facts` and content "Address: It moved to 12 Rizal St" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Province" on a venue with no province set
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending a venue correction
- **THEN** the item reads "Venue · Facts" with the venue's name, linking to the venue page
