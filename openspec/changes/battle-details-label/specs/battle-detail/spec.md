## MODIFIED Requirements

### Requirement: Battle facts
The battle page SHALL show a facts panel headed "Battle details" listing the battle's format, whether it is a promo battle, its league, event and date, its venue with the venue's address and its province and region, and every emcee in the battle. The league, event, venue and each emcee SHALL link to their pages, as links in the page as first served. A fact the archive does not hold SHALL be left out, not shown blank. The panel's values SHALL be set in the page's reading typeface, not the monospace data face, with numbers in aligned (tabular) figures.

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

#### Scenario: One typeface for values
- **WHEN** a visitor opens any battle page
- **THEN** the facts panel's names, links, addresses, dates and counts all appear in the reading typeface, with counts in aligned figures

### Requirement: Video facts
When the battle has a video, the facts panel SHALL show its YouTube view and like counts, its upload date, its length, and a "Watch on YouTube" link that opens the video on YouTube. A battle with more than one video SHALL also link each further video. Counts SHALL show in full with thousands separators, without the date they were counted.

#### Scenario: Counted video
- **WHEN** a visitor opens a battle whose video has 1,234,567 views and 8,910 likes counted on 12 Dec 2026, uploaded 4 Mar 2024 and 15 minutes 7 seconds long
- **THEN** the facts panel shows "1,234,567" views, "8,910" likes, the upload date and the length "15:07", and no "Counted" row

#### Scenario: Not yet counted
- **WHEN** a battle's video has never been counted
- **THEN** the views, likes, upload date and length are left out and the "Watch on YouTube" link is still shown

#### Scenario: No video
- **WHEN** a battle has no video
- **THEN** the facts panel shows no video facts

### Requirement: Suggesting a battle facts correction

The battle page's "Battle details" section SHALL offer "Suggest a correction", a form where the visitor picks which fact is wrong (any fact shown in the Match, Result and Video groups except the YouTube view count and like count, or "Something else"), sees what is listed now for that fact, and describes the fix in free text. While the page hides results, the winner's listed value SHALL read "Hidden". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent.

#### Scenario: Reporting a wrong date

- **WHEN** a signed-in fan opens "Suggest a correction" in Battle details, picks "Date", writes "It was Jul 07, 2012" and sends it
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

### Requirement: Counts recounted on visit
When a visitor opens a battle page whose video was never counted or was last counted 24 hours ago or more, the page SHALL ask for a recount once, after it is shown, and SHALL replace the views and likes in the facts panel with the answer without a reload. The request SHALL NOT delay the page or the video. When the recount is refused or fails, the page SHALL keep the counts it has and show no error. Counts under 24 hours old SHALL cause no request.

#### Scenario: Old counts
- **WHEN** a visitor opens a battle last counted three days ago
- **THEN** the facts panel first shows the stored counts, then the new counts

#### Scenario: Recent counts
- **WHEN** a visitor opens a battle counted two hours ago
- **THEN** no recount is requested

#### Scenario: Recount fails
- **WHEN** the recount is refused or YouTube does not answer
- **THEN** the facts panel keeps the stored counts, and no error is shown

### Requirement: Section order
The battle page's sections SHALL come in this order in the page as served: video, emcee section, transcript, judges' decision, reviews, battle details, other battles from the event, other battles of each emcee. Small screens SHALL show them in one column in that order, never reordered by styling alone.

#### Scenario: Lyrics on a phone
- **WHEN** a visitor opens Damsa vs Towpher on a 412×823 screen
- **THEN** the first lyric line is within two and a half screens of the top, and the decision comes after the lyrics

#### Scenario: Keyboard order
- **WHEN** a visitor on a phone-sized screen moves through the page with the Tab key or a screen reader
- **THEN** the sections are reached in the order they are seen
