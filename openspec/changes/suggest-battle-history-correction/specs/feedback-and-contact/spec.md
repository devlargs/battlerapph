## MODIFIED Requirements

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league, location, event or tournament. Emcee, league and location feedback SHALL name a field of that page, location feedback MAY name the field `facts` (a correction to a fact on the venue page), and emcee feedback MAY name the field `facts` (a correction to the emcee's battle history); battle feedback MAY name the field `matchup` (a correction to who battled on which side) or `facts` (a correction to a fact in the battle facts panel) and SHALL NOT name any other; event feedback SHALL name the field `facts` (a correction to a fact on the event page); tournament feedback SHALL name the field `facts` (a correction to a fact on the tournament page); verse feedback SHALL NOT name a field. A hundred feedback items from one user, or five hundred from one IP address, within an hour SHALL make the next one be refused with 429 "Too many messages. Please try again later." Ten uploaded pictures from one user, or thirty from one IP address, within an hour SHALL make the next uploaded picture be refused the same way, without blocking other feedback; a picture link SHALL NOT count as an uploaded picture. The database SHALL enforce the same limits on insert, so concurrent requests cannot exceed them.

#### Scenario: Signed-out feedback
- **WHEN** a caller without a session sends feedback
- **THEN** the response is 401 "Sign in to send feedback."

#### Scenario: Eleventh feedback in an hour
- **WHEN** a user who sent 10 feedback items without pictures in the last hour sends another
- **THEN** it is stored

#### Scenario: Over the hourly feedback limit
- **WHEN** a user who sent 100 feedback items in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."

#### Scenario: Eleventh uploaded picture in an hour
- **WHEN** a user who uploaded 10 avatar pictures in the last hour uploads another
- **THEN** the response is 429 "Too many messages. Please try again later." and no picture is stored

#### Scenario: Text feedback after the picture limit
- **WHEN** a user who uploaded 10 avatar pictures in the last hour sends a lyric correction
- **THEN** it is stored

#### Scenario: Matchup correction
- **WHEN** a signed-in user sends battle feedback with field `matchup`
- **THEN** it is stored as pending battle feedback with that field

#### Scenario: Facts correction
- **WHEN** a signed-in user sends battle feedback with field `facts`
- **THEN** it is stored as pending battle feedback with that field

#### Scenario: Event facts correction
- **WHEN** a signed-in user sends event feedback with field `facts`
- **THEN** it is stored as pending event feedback with that field

#### Scenario: Tournament facts correction
- **WHEN** a signed-in user sends tournament feedback with field `facts`
- **THEN** it is stored as pending tournament feedback with that field

#### Scenario: Venue facts correction
- **WHEN** a signed-in user sends location feedback with field `facts`
- **THEN** it is stored as pending location feedback with that field

#### Scenario: Other battle field
- **WHEN** a user sends battle feedback with field `alias`
- **THEN** the response is 400 and nothing is stored

#### Scenario: Battle history correction
- **WHEN** a signed-in user sends emcee feedback with field `facts`
- **THEN** it is stored as pending emcee feedback with that field

### Requirement: Reviewing feedback
Admins SHALL see feedback filtered by status (Pending by default, Approved, Rejected or All) and be able to reject it or view it. For battle (without a field), emcee, league and location feedback (other than a location facts correction or an emcee battle history correction) the view SHALL show the change as a difference, and approving SHALL apply it to the record and mark the feedback approved. A battle matchup correction SHALL be shown as the battle's current lineup next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the battle. A battle facts correction SHALL be shown as the battle's current facts next to the suggestion, and approving it SHALL likewise only mark it approved. An event facts correction SHALL be shown as the event's current name, league, date, venue and poster next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the event. A tournament facts correction SHALL be shown as the tournament's current name, league, format, bracket size, year commenced, status and picture next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the tournament. A location facts correction SHALL be shown as the venue's current name, region, province, address, email, phone, picture and map next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the venue. An emcee battle history correction SHALL be shown as the emcee's current battle history, one battle per line with its date, name, result, format, event and league, next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the emcee or any battle.

#### Scenario: Approving emcee feedback
- **WHEN** an admin approves feedback suggesting a new emcee bio
- **THEN** the emcee's bio becomes the suggested text and the feedback is approved

#### Scenario: Approving a matchup correction
- **WHEN** an admin approves a battle matchup correction
- **THEN** the feedback is approved and the battle's transcript and emcees are unchanged

#### Scenario: Approving a facts correction
- **WHEN** an admin approves a battle facts correction
- **THEN** the feedback is approved and nothing on the battle or its event changes

#### Scenario: Approving an event facts correction
- **WHEN** an admin approves an event facts correction
- **THEN** the feedback is approved and nothing on the event changes

#### Scenario: Approving a tournament facts correction
- **WHEN** an admin approves a tournament facts correction
- **THEN** the feedback is approved and nothing on the tournament or its bracket changes

#### Scenario: Approving a location facts correction
- **WHEN** an admin approves a location facts correction
- **THEN** the feedback is approved and nothing on the venue changes

#### Scenario: Approving a battle history correction
- **WHEN** an admin approves an emcee battle history correction
- **THEN** the feedback is approved and nothing on the emcee or their battles changes

### Requirement: Own feedback history
A signed-in user SHALL be able to list only their own feedback, newest first, 20 at a time, optionally filtered by status. Each item SHALL give its status, when it was sent, what it is about (the battle for a line correction; the emcee, league or venue and the field otherwise, each with its name and page link when it still exists) and what was suggested. A battle history correction SHALL be labelled "Emcee · Battle history".

#### Scenario: Listing
- **WHEN** a user who sent three feedback items opens their history
- **THEN** they see those three, newest first, and no one else's

#### Scenario: Signed out
- **WHEN** a caller without a session asks for a feedback history
- **THEN** nothing is returned

#### Scenario: Battle history correction
- **WHEN** a user who sent a correction to an emcee's battle history opens their history
- **THEN** the item reads "Emcee · Battle history" and links to that emcee

### Requirement: Accepting feedback from the list
Every pending item in the admin feedback list SHALL offer Accept next to Reject and View. Accept SHALL ask for confirmation, saying what will change, and on confirmation SHALL do what approving that kind of feedback in the view does: apply a line correction, replace the field of a battle, emcee, league or venue suggestion, store an avatar suggestion as the emcee's picture, or only mark a lineup, facts or battle history correction approved. An item that is not pending SHALL NOT offer Accept. When the approval is refused (the line changed, or a linked picture cannot be downloaded) nothing SHALL change, the item SHALL stay pending and the admin SHALL be told why.

#### Scenario: Accepting a line correction from the list
- **WHEN** an admin presses Accept on a pending line correction whose line still reads the original text, and confirms
- **THEN** the line reads the suggestion on the site, the feedback is approved and its row shows approved in place

#### Scenario: Cancelling
- **WHEN** an admin presses Accept and cancels the confirmation
- **THEN** nothing changes and the item stays pending

#### Scenario: Line changed since it was sent
- **WHEN** an admin accepts a line correction after the line was edited
- **THEN** the line and the feedback are unchanged and the admin is told the line has changed

#### Scenario: Accepting a facts correction
- **WHEN** an admin accepts a pending event facts correction
- **THEN** the feedback is approved and nothing on the event changes

#### Scenario: Reviewed item
- **WHEN** an admin looks at an approved, rejected or withdrawn item in the list
- **THEN** it offers no Accept button

#### Scenario: Accepting a battle history correction
- **WHEN** an admin accepts a pending emcee battle history correction
- **THEN** the feedback is approved and nothing on the emcee or their battles changes
