## MODIFIED Requirements

### Requirement: Suggesting an event correction

The event page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Event name", "League", "Date", "Venue", "Poster", "Battles on the card" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. For "Venue" the form SHALL offer every venue of the archive in a list, A to Z, without the one listed now, and end it with "Something else", which SHALL bring the free text so a venue the archive does not have can be named. Nothing SHALL be sent until a venue is picked or written. A picked venue SHALL be stored as "Venue: <name>". When the venues cannot be loaded, the form SHALL say so and still offer "Something else". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending event feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Event · Facts" and link to the event.

#### Scenario: Reporting a wrong venue

- **WHEN** a signed-in fan opens "Suggest a correction" on an event page, picks "Venue", then "Something else", writes "It was at Tondo Covered Court" and sends it
- **THEN** a pending event feedback item with field `facts` and content "Venue: It was at Tondo Covered Court" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Date"
- **THEN** the form shows the event's date as it appears on the page as what is listed now

#### Scenario: Nothing recorded

- **WHEN** the event has no venue and the fan picks "Venue"
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending an event correction
- **THEN** the item reads "Event · Facts" with the event's name, linking to the event page

#### Scenario: Picking a venue of the archive

- **WHEN** a signed-in fan picks "Venue" on an event listed at Baraks, picks "Tiu Theater" and sends it
- **THEN** a pending event feedback item with content "Venue: Tiu Theater" is stored, and Baraks was not among the venues offered

#### Scenario: Venues cannot be loaded

- **WHEN** the fan picks "Venue" and the venues cannot be loaded
- **THEN** the form says so, and picking "Something else" lets the fan write the venue and send it
