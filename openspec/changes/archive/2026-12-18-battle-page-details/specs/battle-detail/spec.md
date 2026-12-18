## ADDED Requirements

### Requirement: Battle facts
The battle page SHALL show a "Battle facts" panel listing the battle's format, whether it is a promo battle, its league, event and date, its venue with the venue's address and its province and region, and every emcee in the battle. The league, event, venue and each emcee SHALL link to their pages, as links in the page as first served. A fact the archive does not hold SHALL be left out, not shown blank.

#### Scenario: Venue shown
- **WHEN** a visitor opens a battle whose event has a venue
- **THEN** the facts panel shows the venue's name linking to its venue page, its address and its province and region

#### Scenario: Team battle lists everyone
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees
- **THEN** the facts panel shows the format "2 vs 2" and all four emcees, each linking to their profile

#### Scenario: Missing region
- **WHEN** a battle's venue has no region recorded
- **THEN** the facts panel shows the province without a blank or placeholder for the region

#### Scenario: Promo battle
- **WHEN** a visitor opens a battle marked as a promo battle
- **THEN** the facts panel says it is a promo battle

### Requirement: Battle result in facts
The facts panel SHALL show the battle's winner or winners, each linking to their profile, or "Not recorded" when no winner is recorded. While Hide results is on and the visitor has not revealed the results, the winners SHALL be replaced by "Hidden".

#### Scenario: Winner recorded
- **WHEN** a visitor opens a battle with a recorded winner
- **THEN** the facts panel shows that winner

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a battle with a recorded winner
- **THEN** the facts panel shows "Hidden" instead of the winner until they reveal the results

### Requirement: Video facts
When the battle has a video, the facts panel SHALL show its YouTube view and like counts with the date they were last counted, its upload date, its length, and a "Watch on YouTube" link that opens the video on YouTube. A battle with more than one video SHALL also link each further video. Counts SHALL show in full with thousands separators.

#### Scenario: Counted video
- **WHEN** a visitor opens a battle whose video has 1,234,567 views and 8,910 likes counted on 12 Dec 2026, uploaded 4 Mar 2024 and 15 minutes 7 seconds long
- **THEN** the facts panel shows "1,234,567" views, "8,910" likes, the counted date, the upload date and the length "15:07"

#### Scenario: Not yet counted
- **WHEN** a battle's video has never been counted
- **THEN** the views, likes, upload date and length are left out and the "Watch on YouTube" link is still shown

#### Scenario: No video
- **WHEN** a battle has no video
- **THEN** the facts panel shows no video facts

### Requirement: Transcript facts
The facts panel SHALL show how many rounds and lines the transcript has and how many verse breakdowns and references are attached to it, or "No transcript yet" when the battle has no transcript.

#### Scenario: Transcribed battle
- **WHEN** a visitor opens a battle with a three-round transcript of 120 lines
- **THEN** the facts panel shows 3 rounds and 120 lines

#### Scenario: Untranscribed battle
- **WHEN** a visitor opens a battle with no transcript
- **THEN** the facts panel says "No transcript yet"
