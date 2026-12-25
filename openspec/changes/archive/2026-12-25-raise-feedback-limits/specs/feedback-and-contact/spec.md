# Spec Delta

## MODIFIED Requirements

### Requirement: Content feedback
Signed-in users SHALL be able to send feedback (up to 10000 characters) about an emcee, battle, verse, league, location, event or tournament. Emcee, league and location feedback SHALL name a field of that page, and location feedback MAY name the field `facts` (a correction to a fact on the venue page); battle feedback MAY name the field `matchup` (a correction to who battled on which side) or `facts` (a correction to a fact in the battle facts panel) and SHALL NOT name any other; event feedback SHALL name the field `facts` (a correction to a fact on the event page); tournament feedback SHALL name the field `facts` (a correction to a fact on the tournament page); verse feedback SHALL NOT name a field. A hundred feedback items from one user, or five hundred from one IP address, within an hour SHALL make the next one be refused with 429 "Too many messages. Please try again later." Ten uploaded pictures from one user, or thirty from one IP address, within an hour SHALL make the next uploaded picture be refused the same way, without blocking other feedback; a picture link SHALL NOT count as an uploaded picture. The database SHALL enforce the same limits on insert, so concurrent requests cannot exceed them.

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
