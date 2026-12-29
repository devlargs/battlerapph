## ADDED Requirements

### Requirement: One correction control
Every page of the website that takes corrections to its facts SHALL offer them with the same control: the words "Suggest a correction", the same icon and the same style, in a page header or a section head alike. The form it opens SHALL be titled "Suggest a correction".

#### Scenario: Same control on every page
- **WHEN** a visitor opens an emcee, event, tournament, venue or league page
- **THEN** its header offers "Suggest a correction", looking the same on each

#### Scenario: Header and section head
- **WHEN** a visitor opens an emcee page with a battle history
- **THEN** the control in the header and the one in the battle history's head look the same

## MODIFIED Requirements

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league, location, event or tournament. Emcee, league and location feedback SHALL name a field of that page, location feedback MAY name the field `facts` (a correction to a fact on the venue page), league feedback MAY name the field `facts` (a correction to a fact on the league page), and emcee feedback MAY name the field `facts` (a correction to the emcee's battle history); battle feedback MAY name the field `matchup` (a correction to who battled on which side) or `facts` (a correction to a fact in the battle facts panel or to the judges' decision) and SHALL NOT name any other; event feedback SHALL name the field `facts` (a correction to a fact on the event page); tournament feedback SHALL name the field `facts` (a correction to a fact on the tournament page); verse feedback SHALL NOT name a field. A hundred feedback items from one user, or five hundred from one IP address, within an hour SHALL make the next one be refused with 429 "Too many messages. Please try again later." Ten uploaded pictures from one user, or thirty from one IP address, within an hour SHALL make the next uploaded picture be refused the same way, without blocking other feedback; a picture link SHALL NOT count as an uploaded picture. The database SHALL enforce the same limits on insert, so concurrent requests cannot exceed them.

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

#### Scenario: League facts correction
- **WHEN** a signed-in user sends league feedback with field `facts`
- **THEN** it is stored as pending league feedback with that field

### Requirement: Reviewing feedback
Admins SHALL see feedback filtered by status (Pending by default, Approved, Rejected or All) and be able to reject it or view it. For battle (without a field), emcee, league and location feedback (other than a location or league facts correction or an emcee battle history correction) the view SHALL show the change as a difference, and approving SHALL apply it to the record and mark the feedback approved. A battle matchup correction SHALL be shown as the battle's current lineup next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the battle. A battle facts correction SHALL be shown as the battle's current facts, with each recorded judge and who they voted for, next to the suggestion, and approving it SHALL likewise only mark it approved. An event facts correction SHALL be shown as the event's current name, league, date, venue and poster next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the event, unless it is an event date correction that can be applied (see "Applying an event date correction"). A tournament facts correction SHALL be shown as the tournament's current name, league, format, bracket size, year commenced, status and picture next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the tournament. A location facts correction SHALL be shown as the venue's current name, region, province, address, email, phone, picture and map next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the venue. A league facts correction SHALL be shown as the league's current name, description, links, founders and picture next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the league. An emcee battle history correction SHALL be shown as the emcee's current battle history, one battle per line with its date, name, result, format, event and league, next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the emcee or any battle.

#### Scenario: Approving emcee feedback
- **WHEN** an admin approves feedback suggesting a new emcee bio
- **THEN** the emcee's bio becomes the suggested text and the feedback is approved

#### Scenario: Approving a matchup correction
- **WHEN** an admin approves a battle matchup correction
- **THEN** the feedback is approved and the battle's transcript and emcees are unchanged

#### Scenario: Approving a facts correction
- **WHEN** an admin approves a battle facts correction
- **THEN** the feedback is approved and nothing on the battle or its event changes

#### Scenario: Reviewing a judges correction
- **WHEN** an admin views a battle facts correction starting with "A missing judge" on a battle judged by Batas, who voted for Loonie
- **THEN** the battle's current facts list Batas with the vote for Loonie, and approving changes no judging

#### Scenario: Approving an event facts correction
- **WHEN** an admin approves an event facts correction about the venue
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

#### Scenario: Approving a league facts correction
- **WHEN** an admin approves a league facts correction
- **THEN** the feedback is approved and nothing on the league changes
