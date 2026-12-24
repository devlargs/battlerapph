## ADDED Requirements

### Requirement: Suggesting a battle facts correction

The battle page's "Battle facts" section SHALL offer "Suggest a correction", a form where the visitor picks which fact is wrong (any fact shown in the Match, Result and Video groups except the YouTube view count, like count and counted date, or "Something else"), sees what is listed now for that fact, and describes the fix in free text. While the page hides results, the winner's listed value SHALL read "Hidden". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent.

#### Scenario: Reporting a wrong date

- **WHEN** a signed-in fan opens "Suggest a correction" in Battle facts, picks "Date", writes "It was Jul 07, 2012" and sends it
- **THEN** a pending battle feedback item with field `facts` and content "Date: It was Jul 07, 2012" is stored, and the form says it was sent for review with a link to the settings page

#### Scenario: Results hidden

- **WHEN** results are hidden and the fan picks the winner fact
- **THEN** the form shows "Hidden" as what is listed now, not the winner's name

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Too long

- **WHEN** the description is longer than 1,000 characters
- **THEN** the form says so and nothing is sent
