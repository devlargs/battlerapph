## MODIFIED Requirements

### Requirement: Reviewing feedback
Admins SHALL see feedback filtered by status (Pending by default, Approved, Rejected or All) and be able to reject it or view it. For battle (without a field), emcee, league and location feedback (other than a location or league facts correction or an emcee battle history correction) the view SHALL show the change as a difference, and approving SHALL apply it to the record and mark the feedback approved. A battle matchup correction SHALL be shown as the battle's current lineup next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the battle. A battle facts correction SHALL be shown as the battle's current facts, with each recorded judge and who they voted for, next to the suggestion, and approving it SHALL likewise only mark it approved, unless it is a venue correction that can be applied (see "Applying a venue correction"). An event facts correction SHALL be shown as the event's current name, league, date, venue and poster next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the event, unless it is an event date correction that can be applied (see "Applying an event date correction") or a venue correction that can be applied (see "Applying a venue correction"). A tournament facts correction SHALL be shown as the tournament's current name, league, format, bracket size, year commenced, status and picture next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the tournament. A location facts correction SHALL be shown as the venue's current name, region, province, address, email, phone, picture and map next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the venue. A league facts correction SHALL be shown as the league's current name, description, links, founders and picture next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the league. An emcee battle history correction SHALL be shown as the emcee's current battle history, one battle per line with its date, name, result, format, event and league, next to the suggestion, and approving it SHALL only mark it approved, changing nothing on the emcee or any battle.

#### Scenario: Approving emcee feedback
- **WHEN** an admin approves feedback suggesting a new emcee bio
- **THEN** the emcee's bio becomes the suggested text and the feedback is approved

#### Scenario: Approving a matchup correction
- **WHEN** an admin approves a battle matchup correction
- **THEN** the feedback is approved and the battle's transcript and emcees are unchanged

#### Scenario: Approving a facts correction
- **WHEN** an admin approves a battle facts correction about the format
- **THEN** the feedback is approved and nothing on the battle or its event changes

#### Scenario: Reviewing a judges correction
- **WHEN** an admin views a battle facts correction starting with "A missing judge" on a battle judged by Batas, who voted for Loonie
- **THEN** the battle's current facts list Batas with the vote for Loonie, and approving changes no judging

#### Scenario: Approving an event facts correction
- **WHEN** an admin approves an event facts correction about the venue that names no venue of the archive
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

### Requirement: Accepting feedback from the list
Every pending item in the admin feedback list SHALL offer Accept next to Reject and View. Accept SHALL ask for confirmation, saying what will change, and on confirmation SHALL do what approving that kind of feedback in the view does: apply every line correction of the row, replace the field of a battle, emcee, league or venue suggestion, store an avatar suggestion as the emcee's picture, set the event's date from an event date correction that gives one date, set the event's venue from a venue correction that can be applied, or only mark any other lineup, facts or battle history correction approved. For line corrections the confirmation SHALL list each line as it is and as suggested. Accept and Reject on a row of line corrections SHALL act on all of its corrections in one request. An item that is not pending SHALL NOT offer Accept. When the approval is refused (the line changed, or a linked picture cannot be downloaded) nothing SHALL change, the item SHALL stay pending and the admin SHALL be told why.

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
- **WHEN** an admin accepts a pending event facts correction about the venue that names no venue of the archive
- **THEN** the feedback is approved and nothing on the event changes

#### Scenario: Accepting an event date correction
- **WHEN** an admin presses Accept on a pending event correction reading "Date: June 26, 2022"
- **THEN** the confirmation says the event's date becomes Jun 26, 2022, and on confirming the event has that date and the feedback is approved

#### Scenario: Reviewed item
- **WHEN** an admin looks at an approved, rejected or withdrawn item in the list
- **THEN** it offers no Accept button

#### Scenario: Accepting a battle history correction
- **WHEN** an admin accepts a pending emcee battle history correction
- **THEN** the feedback is approved and nothing on the emcee or their battles changes

#### Scenario: Accepting several line corrections
- **WHEN** an admin presses Accept on a row holding seven line corrections and confirms
- **THEN** all seven lines read their suggestions, the battle's verse revision goes up by one and the row shows approved

#### Scenario: Rejecting several line corrections
- **WHEN** an admin presses Reject on a row holding seven line corrections and confirms
- **THEN** all seven are rejected and no line changes

#### Scenario: Accepting a venue correction
- **WHEN** an admin presses Accept on a pending event correction reading "Venue: Tiu Theater", and the archive has that venue
- **THEN** the confirmation says the event's venue becomes Tiu Theater, and on confirming the event has that venue and the feedback is approved

## ADDED Requirements

### Requirement: Applying a venue correction
When a pending event or battle facts correction is about the venue and its text is exactly the name of one venue of the archive, its view SHALL offer "Apply and approve" and "Approve only". "Apply and approve" SHALL ask for confirmation, naming the event, its venue now and the new one, and on confirming SHALL set the event's venue, change nothing else on the event, and then mark the feedback approved. For a battle correction the event SHALL be the battle's, and the confirmation SHALL say that every battle of the event changes with it. "Approve only" SHALL only mark it approved. When the event cannot be saved, the feedback SHALL stay pending and the admin SHALL be told why. When the text names no venue of the archive, or a name several venues share, when the event already has that venue, or when the event no longer exists, the view SHALL offer only "Approve", which changes nothing on the event.

#### Scenario: Applying a picked venue
- **WHEN** an admin opens a pending correction "Venue: Undisclosed Location" for the event Ahon 11 Luzon, Day 2, held at Baraks, presses "Apply and approve" and confirms
- **THEN** the event's venue is Undisclosed Location, its name, league, date, poster and note are unchanged, and the feedback is approved

#### Scenario: Venue correction of a battle
- **WHEN** an admin applies "Venue: Tiu Theater" sent from a battle page
- **THEN** the confirmation names the battle's event and says all its battles change, and on confirming the event's venue is Tiu Theater

#### Scenario: Approving without applying
- **WHEN** an admin presses "Approve only" on a venue correction and confirms
- **THEN** the feedback is approved and the event keeps its venue

#### Scenario: Venue written by hand
- **WHEN** the correction reads "Venue: It was at the new gym in Pasig"
- **THEN** only "Approve" is offered, and its confirmation says to fix the event by hand

#### Scenario: Save refused
- **WHEN** the event cannot be saved while applying
- **THEN** the admin is told why and the feedback stays pending
