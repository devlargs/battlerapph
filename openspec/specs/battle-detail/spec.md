# battle-detail Specification

## Purpose
Defines the battle page: the video, who battled, the official judges' decision, related battles and the transcript.

## Requirements

### Requirement: Battle page address
`/battles/<id or slug>` SHALL show the battle, accept an optional `t` (seconds, 0 or more) for the video start, and show a not-found page when no battle matches.

#### Scenario: Unknown battle
- **WHEN** a visitor opens a battle address that matches nothing
- **THEN** a not-found page is shown

### Requirement: Battle header
The page SHALL show league, event and date, the heading "A vs B" (or the battle name when there are not exactly two emcees), a link back to all battles, and a "Copy link" button that copies the address and confirms "Link copied to clipboard". Above them it SHALL show a breadcrumb: Home, Events, the event and the battle, each but the last a link, or Home, Battles and the battle when it has no event. The league SHALL link to its league page, the event to its event page, each emcee name in the heading to that emcee's profile, and "All battles" to `/battles`; these SHALL be links in the page as first served, not only after it loads.

#### Scenario: Copying the link
- **WHEN** a visitor clicks "Copy link"
- **THEN** the page address is copied and the confirmation toast appears

#### Scenario: Opening the event from a battle
- **WHEN** a visitor clicks the event name above the battle heading
- **THEN** that event's page opens

#### Scenario: Opening the league's events
- **WHEN** a visitor clicks the league name above the battle heading
- **THEN** that league's page opens

#### Scenario: Emcee in the heading
- **WHEN** a visitor clicks an emcee's name in the "A vs B" heading
- **THEN** that emcee's profile opens

#### Scenario: Links in the served page
- **WHEN** a crawler fetches a battle page without running scripts
- **THEN** the page contains links to `/battles`, the event page and each emcee's profile

#### Scenario: Breadcrumb
- **WHEN** a visitor opens Damsa vs Towpher, held at Unibersikulo 7
- **THEN** the breadcrumb reads Home / Events / Unibersikulo 7 / Damsa vs Towpher, and "Unibersikulo 7" opens the event page

### Requirement: Video
The page SHALL embed the battle's YouTube video without autoplay, starting at `t` when given, or say "No video yet" and that the battle has not been released on YouTube when there is none.

#### Scenario: Shared timestamp
- **WHEN** a visitor opens the battle with `?t=90`
- **THEN** the video starts at 1:30

#### Scenario: Battle without a video
- **WHEN** a visitor opens a decided battle that has no video yet
- **THEN** the page says "No video yet" in place of the player, and shows the emcees and the decision as usual

### Requirement: Emcee cards
The page SHALL show each emcee with picture, name linking to their profile and short description, with the record that fits the battle's format. When the emcees form two sides (a one-on-one battle, or a team battle whose result is recorded) they SHALL be shown as "Tale of the tape", one side against the other; otherwise they SHALL be shown together under "Emcees" with no "vs".

#### Scenario: Visiting an emcee
- **WHEN** a visitor clicks an emcee's name
- **THEN** that emcee's profile opens

#### Scenario: Team battle with no result
- **WHEN** a visitor opens a 2 vs 2 battle with four emcees and no recorded winner
- **THEN** the page shows all four emcee cards under "Emcees", no "Tale of the tape" pairing and no record

### Requirement: Judges' decision
The page SHALL list each official judge with their name, who they voted for and their comment, or "No official decision recorded" when there are none. The name of a judge who is an emcee SHALL link to their profile by slug; any other judge's name SHALL be plain text.

#### Scenario: Battle without judging
- **WHEN** a battle has no judges recorded
- **THEN** the judges tab says "No official decision recorded"

#### Scenario: Judge who is not an emcee
- **WHEN** a battle was judged by someone who is not an emcee in the archive
- **THEN** their name is shown without a link

#### Scenario: Judge who is an emcee
- **WHEN** a battle was judged by the emcee with slug `batas`
- **THEN** the judge's name links to `/emcees/batas`

### Requirement: Transcript
The page SHALL show the lyrics grouped by round and speaker, each line with its MM:SS time and its own link anchor. Clicking a line SHALL jump the video to it; opening the page with a line anchor SHALL jump there once the video is ready. Only rounds and the battle's emcees SHALL be headings. A named speaker who is not in the battle SHALL be labelled with their name, and speakers nobody has identified SHALL share the label "Host / others", with consecutive ones under one label; neither label is a heading. When a transcript carries only placeholder speakers, the ones with the most lines SHALL be taken as the emcees, whatever their number. Lines in a named section SHALL be headed Intro, Judging or Results instead of a round number, here and in the watch page's round buttons. Without lyrics the panel SHALL say "No transcript yet".

#### Scenario: Clicking a line
- **WHEN** a visitor clicks a transcript line
- **THEN** the video jumps to that line's time

#### Scenario: Shared line link
- **WHEN** a visitor opens a link ending in a line anchor
- **THEN** the video jumps to that line once ready

#### Scenario: Unidentified speakers
- **WHEN** a transcript has lines by three unidentified speakers in a row
- **THEN** they appear under one "Host / others" label, and no heading on the page reads "MC" and a number

#### Scenario: Emcee behind a low placeholder number
- **WHEN** a one-on-one transcript has 190 lines by one placeholder speaker, 186 by "SPEAKER 04" and at most 21 by any other
- **THEN** the first two are shown as the two emcees and the rest as "Host / others"

#### Scenario: Named host
- **WHEN** the host Anygma speaks between two verses
- **THEN** those lines are labelled "Anygma", and the label is not a heading

#### Scenario: Named sections
- **WHEN** a transcript has an introduction, three rounds, judging and results
- **THEN** its headings read Intro, Round 1, Round 2, Round 3, Judging and Results

### Requirement: Watch mode entry
When the battle has both lyrics and a video, the page SHALL offer a "Watch mode" button that opens watch mode at the same start time.

#### Scenario: No lyrics
- **WHEN** a battle has a video but no lyrics
- **THEN** no "Watch mode" button is shown

### Requirement: More from the event
The page SHALL list the other battles from the same event, under a "More from <event>" heading that links to the event page.

#### Scenario: Event with several battles
- **WHEN** a battle's event has other battles
- **THEN** they appear under "More from" the event name

#### Scenario: Heading opens the event
- **WHEN** a visitor clicks the "More from" heading
- **THEN** that event's page opens

### Requirement: Playback does not redraw the page
While the battle video plays, the battle page SHALL NOT redraw because the playback position advanced; it SHALL redraw only on visitor actions or player state changes (ready, play, pause). Jumping to a transcript line SHALL still seek the video.

#### Scenario: Video playing
- **WHEN** the video plays for several seconds with no visitor action
- **THEN** the battle page is not redrawn as the position advances

#### Scenario: Jump to a line
- **WHEN** a visitor jumps to a transcript line
- **THEN** the video seeks to that line's time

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

### Requirement: Battle result in facts
The facts panel SHALL show the battle's winner or winners, each linking to their profile, or "Not recorded" when no winner is recorded. While Hide results is on and the visitor has not revealed the results, the winners SHALL be replaced by "Hidden".

#### Scenario: Winner recorded
- **WHEN** a visitor opens a battle with a recorded winner
- **THEN** the facts panel shows that winner

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a battle with a recorded winner
- **THEN** the facts panel shows "Hidden" instead of the winner until they reveal the results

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

### Requirement: Transcript facts
The facts panel SHALL show how many rounds and lines the transcript has and how many verse breakdowns and references are attached to it, not counting Intro, Judging and Results as rounds, or "No transcript yet" when the battle has no transcript.

#### Scenario: Transcribed battle
- **WHEN** a visitor opens a battle with a three-round transcript of 120 lines
- **THEN** the facts panel shows 3 rounds and 120 lines

#### Scenario: Untranscribed battle
- **WHEN** a visitor opens a battle with no transcript
- **THEN** the facts panel says "No transcript yet"

#### Scenario: Sections are not rounds
- **WHEN** a transcript has an introduction, three rounds and judging
- **THEN** the facts panel shows 3 rounds

### Requirement: One-on-one record on the battle page
In a one-on-one battle each emcee card SHALL show the emcee's record counted from FlipTop one-on-one battles only. In a 1v1v1 (three-way) battle and in a Royal Rumble each card SHALL show the same record, labelled "1v1 record". A 1v1v1 battle SHALL NOT add to that record.

#### Scenario: Emcee with team battles
- **WHEN** an emcee has won 3 and lost 1 FlipTop one-on-one battles and also lost a 2 vs 2 battle
- **THEN** their card on a one-on-one battle page shows "Record 3–1"

#### Scenario: Other league
- **WHEN** an emcee has won 3 and lost 1 FlipTop one-on-one battles and also won a one-on-one battle in another league
- **THEN** their card on a one-on-one battle page shows "Record 3–1"

#### Scenario: Royal Rumble
- **WHEN** a visitor opens a Royal Rumble
- **THEN** every emcee's card shows their FlipTop one-on-one record labelled "1v1 record"

#### Scenario: Three-way battle
- **WHEN** a visitor opens a 1v1v1 battle
- **THEN** all three emcees' cards show their FlipTop one-on-one record labelled "1v1 record", and winning the three-way battle does not change it

### Requirement: Team record on the battle page
In a 2 vs 2, 3 vs 3 or 5 vs 5 battle with a recorded result, the winners SHALL form one side and the rest the other, and each side SHALL show one team record: wins and losses from counted battles of the same format in which exactly those emcees were on the same side. Sides SHALL be ordered by the battle's emcee order, not by who won.

#### Scenario: Pair that teamed up before
- **WHEN** Emcee A and Emcee B won one earlier 2 vs 2 together and lost this one together
- **THEN** their side shows "Team record 1–1"

#### Scenario: Partners on opposite sides elsewhere
- **WHEN** Emcee A and Emcee B were opponents in another 2 vs 2
- **THEN** that battle does not count toward their team record

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a 2 vs 2 with a recorded result
- **THEN** the winning side is not always shown first

### Requirement: No personal scorecard
The battle page SHALL NOT show a personal scorecard: there are no per-round winner picks, round notes or "on your card" verdict for the visitor to fill in.

#### Scenario: Visitor opens a battle
- **WHEN** a visitor opens a battle page
- **THEN** no "Your scorecard" section is shown, and the judges' decision is followed directly by the reviews section

### Requirement: Suggesting a matchup correction

The battle page's emcee section (both "Tale of the tape" and "Emcees") SHALL offer "Suggest a correction", a form that shows the battle's current lineup and takes a free-text description of what is wrong with it. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `matchup`. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A suggestion that is empty or longer than 1,000 characters SHALL NOT be sent.

#### Scenario: Reporting a wrong emcee

- **WHEN** a signed-in fan opens "Suggest a correction", writes "Loonie was not in this battle, it was Ron Henley" and sends it
- **THEN** a pending battle feedback item with field `matchup` is stored and the form says it was sent for review, with a link to the Feedbacks page

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Too long

- **WHEN** the description is longer than 1,000 characters
- **THEN** the form says so and nothing is sent

### Requirement: Suggesting a battle facts correction

The battle page's "Battle details" section SHALL offer "Suggest a correction", a form where the visitor picks which fact is wrong (any fact shown in the Match, Result and Video groups except the YouTube view count and like count, or "Something else"), sees what is listed now for that fact, and describes the fix in free text. For "Venue" the form SHALL offer every venue of the archive in a list, A to Z, without the one listed now, and end it with "Something else", which SHALL bring the free text so a venue the archive does not have can be named. Nothing SHALL be sent until a venue is picked or written. A picked venue SHALL be stored as "Venue: <name>". When the venues cannot be loaded, the form SHALL say so and still offer "Something else". While the page hides results, the winner's listed value SHALL read "Hidden". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent.

#### Scenario: Reporting a wrong date

- **WHEN** a signed-in fan opens "Suggest a correction" in Battle details, picks "Date", writes "It was Jul 07, 2012" and sends it
- **THEN** a pending battle feedback item with field `facts` and content "Date: It was Jul 07, 2012" is stored, and the form says it was sent for review with a link to the Feedbacks page

#### Scenario: Results hidden

- **WHEN** results are hidden and the fan picks the winner fact
- **THEN** the form shows "Hidden" as what is listed now, not the winner's name

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Too long

- **WHEN** the description is longer than 1,000 characters
- **THEN** the form says so and nothing is sent

#### Scenario: Picking a venue of the archive

- **WHEN** a signed-in fan picks "Venue" in Battle details, picks "Tiu Theater" and sends it
- **THEN** a pending battle feedback item with field `facts` and content "Venue: Tiu Theater" is stored

### Requirement: Transcript page weight
The battle page's server-rendered HTML SHALL NOT repeat per-line controls or icons: each transcript line SHALL carry only its time link, its text and its anchor, with any "Pending review" mark. The line text, the `line-…` anchors, the Filipino language marking and the round and speaker headings SHALL stay in the HTML.

#### Scenario: A 394-line battle
- **WHEN** the uncompressed HTML of a battle page with 394 transcript lines is fetched
- **THEN** it is under 300 KB and contains every line's text and `line-…` anchor

#### Scenario: An 818-line battle
- **WHEN** the uncompressed HTML of a battle page with 818 transcript lines is fetched
- **THEN** it is under 600 KB

#### Scenario: Shared line link still highlights
- **WHEN** a visitor opens a battle page link ending in `#line-…`
- **THEN** that line is highlighted

### Requirement: More from each emcee
The page SHALL list, for each emcee, their most viewed other battles under "More from <emcee>", with each battle's event, year and views: up to six per emcee, or up to three when the battle has more than two emcees. The battle itself and its other parts SHALL NOT be listed, and an emcee with no other battle SHALL have no list. The links SHALL be in the page as first served, and the lists SHALL NOT show who won.

#### Scenario: Two emcees with long histories
- **WHEN** a crawler fetches a one-on-one battle page whose emcees each have more than six other battles
- **THEN** the page links six other battles under each emcee, most viewed first

#### Scenario: First battle
- **WHEN** an emcee has no other battle in the archive
- **THEN** the page shows no "More from" list for them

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

### Requirement: Transcript beside the page on wide screens
On wide screens the transcript SHALL be in a second column beside the other sections, starting level with the video.

#### Scenario: Wide screen
- **WHEN** a visitor opens a battle with a long transcript on a wide screen
- **THEN** the transcript is in the second column from the top, and the decision follows the emcee section in the first column with no extra gap

### Requirement: Link to the lyrics
When the battle has a transcript, the page header SHALL show a "Read the lyrics" link beside "Watch mode" that jumps to the top of the transcript, leaving it visible below the site's sticky header. It SHALL be a link in the page as first served.

#### Scenario: Jumping to the lyrics
- **WHEN** a visitor on a phone taps "Read the lyrics"
- **THEN** the page moves to the top of the transcript, and it is not covered by the sticky header

#### Scenario: Lyrics without a video
- **WHEN** a battle has lyrics but no video
- **THEN** "Read the lyrics" is shown without "Watch mode"

#### Scenario: No transcript
- **WHEN** a battle has no transcript
- **THEN** no "Read the lyrics" link is shown

### Requirement: Long transcripts on small screens
On small screens a transcript of more than 60 lines SHALL show its first 40 lines and a "Show all <n> lines" button that reveals the rest and moves keyboard focus to the first revealed line. Every line SHALL be in the served HTML. Opening the page with the anchor of a folded line SHALL show the whole transcript and jump to that line. Wide screens, printing and visitors without scripts SHALL get every line with no button.

#### Scenario: Reaching the decision
- **WHEN** a visitor on a phone opens a battle with 394 lines
- **THEN** 40 lines are shown, followed by "Show all 394 lines" and then the decision

#### Scenario: Showing everything
- **WHEN** the visitor presses "Show all 394 lines"
- **THEN** all lines are shown, the button is gone and focus is on line 41

#### Scenario: Link to a folded line
- **WHEN** a visitor on a phone opens a link to line 300
- **THEN** the whole transcript is shown and line 300 is in view and highlighted

#### Scenario: Short transcript
- **WHEN** a transcript has 60 lines or fewer
- **THEN** every line is shown and there is no button

#### Scenario: Crawler
- **WHEN** a crawler fetches a battle page
- **THEN** the HTML contains every line's text and anchor

### Requirement: Reviews
The battle page SHALL have a Reviews section showing the number of reviews, the average rating and the reviews newest first, 20 at a time with "Show more". A signed-in visitor without a review SHALL see a form with a 1–5 star rating and a text field; once they have a review it SHALL be marked as theirs with Edit and Delete. Admins SHALL see Delete on every review. A signed-out visitor SHALL see a "Sign in to review" button that opens the sign-in dialog. The section SHALL NOT ask for a name or say reviews are kept on the device.

#### Scenario: Review survives reload
- **WHEN** a signed-in visitor posts a review and reloads the page
- **THEN** the review is listed under their username and the count includes it

#### Scenario: Signed-out visitor
- **WHEN** a signed-out visitor opens a battle page
- **THEN** they see the reviews and a "Sign in to review" button instead of the form

#### Scenario: No reviews
- **WHEN** a battle has no reviews
- **THEN** the section shows 0 and invites the visitor to write the first one

### Requirement: Hidden lines are not public
The public data of a battle SHALL leave out lines an admin has hidden, together with their rhyme tags and references. A verse group SHALL cover only its shown lines and SHALL be left out when all of them are hidden. A reference to a hidden line SHALL NOT quote its text or give its time. A battle whose lines are all hidden SHALL be treated as having no transcript. Visitors SHALL NOT be able to annotate a hidden line.

#### Scenario: Hidden line on the battle page
- **WHEN** a battle has ten lines and one is hidden
- **THEN** the transcript, watch mode and the transcript facts show nine lines

#### Scenario: Verse group starting with a hidden line
- **WHEN** the first line of a three-line verse group is hidden
- **THEN** the group is shown over the other two lines

#### Scenario: Referenced from another battle
- **WHEN** a line of another battle references a hidden line
- **THEN** the reference links to the battle without the hidden line's text or time

#### Scenario: Everything hidden
- **WHEN** every line of a battle is hidden
- **THEN** the battle page says "No transcript yet" and the battle is not listed among recent battles for its lyrics

### Requirement: Draft lyrics are marked
While a battle's verses are not published, the battle page SHALL show a "Draft" badge with an icon beside the lyrics' text size control, or directly above the lyrics when they have no such control. The badge SHALL NOT be part of the lyrics heading's text. Published lyrics and battles without lyrics SHALL show no badge.

#### Scenario: Unchecked lyrics
- **WHEN** a visitor opens a battle whose verses are "In Progress"
- **THEN** "Draft" with an icon is shown beside the text size control

#### Scenario: Unchecked lyrics without timed lines
- **WHEN** a visitor opens a battle whose unpublished lyrics have no timed lines
- **THEN** "Draft" with an icon is shown directly above the lyrics

#### Scenario: Published lyrics
- **WHEN** a visitor opens a battle whose verses are published
- **THEN** no "Draft" badge is shown

### Requirement: Draft badge explains itself
Hovering the "Draft" badge with a mouse or pressing it SHALL show a note saying that the lyrics have not been checked by hand yet and that a person will transcribe them later on. A pressed note SHALL stay open until the badge is pressed again, the visitor presses elsewhere, moves keyboard focus away or presses Escape. The note SHALL stay within the screen at 320 px wide.

#### Scenario: Hovering the badge
- **WHEN** a visitor moves the mouse over the badge
- **THEN** the note is shown, and it closes shortly after the mouse leaves the badge and the note

#### Scenario: Pressing the badge on a phone
- **WHEN** a visitor taps the badge
- **THEN** the note is shown and stays until they tap the badge again or tap elsewhere

### Requirement: Result on the emcee cards
When a battle has a recorded winner, each emcee card SHALL state its side's result in words at the top of the card: "Winner" with a trophy for the winning side and "Lost" for the others. The result SHALL NOT be told by colour alone, and the winner's banner SHALL be the more prominent. When no winner is recorded, or the recorded winners do not single out a side, no card SHALL show a result. While Hide results is on and the visitor has not revealed the results, every card SHALL read "Result hidden" instead, and the result SHALL NOT be visible while the page loads.

#### Scenario: Decided one-on-one
- **WHEN** a visitor opens a one-on-one battle that Poison13 won against Keelan
- **THEN** Poison13's card reads "Winner" and Keelan's card reads "Lost"

#### Scenario: Decided team battle
- **WHEN** a visitor opens a 2 vs 2 with a recorded result
- **THEN** the winning side's card reads "Winner" once for both emcees and the other side's card reads "Lost"

#### Scenario: No winner recorded
- **WHEN** a visitor opens a battle with no recorded winner
- **THEN** no emcee card shows "Winner", "Lost" or "Result hidden"

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a decided battle
- **THEN** both cards read "Result hidden" until they reveal the results, then "Winner" and "Lost"

### Requirement: Main event on the battle page
The header of a battle that is its event's main event SHALL show the label "Main event" beside the event's name, in the page as first served. A later part of a battle SHALL show it when part 1 is the main event. Any other battle SHALL NOT show it.

#### Scenario: Main event battle
- **WHEN** a visitor opens the battle set as its event's main event
- **THEN** the header shows "Main event" beside the event's name

#### Scenario: Another battle of the event
- **WHEN** a visitor opens a battle that is not its event's main event
- **THEN** the header shows no "Main event" label

#### Scenario: Later part of the main event
- **WHEN** a visitor opens part 2 of a battle whose part 1 is the main event
- **THEN** the header shows "Main event"

### Requirement: Lyrics heading names the battle
When a battle has lyrics, they SHALL have a visually hidden heading, in the page as first served, reading "<A> vs <B> lyrics & verses" for a one-on-one, and the battle's name followed by "lyrics & verses" otherwise. The page SHALL NOT show that title or a count of bars above the lyrics.

#### Scenario: One-on-one
- **WHEN** a screen reader user moves by headings on the battle of Loonie and Zaito
- **THEN** the heading of the lyrics reads "Loonie vs Zaito lyrics & verses"

#### Scenario: Nothing repeated above the lyrics
- **WHEN** a visitor opens a battle with timed lyrics
- **THEN** the lyrics panel starts with the text size control, with no title and no bar count above it

### Requirement: Result colour on the emcee cards
When a battle has a recorded winner, the winning side's emcee card SHALL have a blue top border and every other side's card a red one, wherever the card is placed. When no card shows a result, or while results are hidden, every card SHALL have the same neutral top border, and the colour SHALL NOT be visible while the page loads for a visitor with Hide results on.

#### Scenario: Winner listed second
- **WHEN** a visitor opens a battle whose second emcee won
- **THEN** the second card has the blue top border and the first card the red one

#### Scenario: No winner recorded
- **WHEN** a visitor opens a battle with no recorded winner
- **THEN** every emcee card has the same neutral top border

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a decided battle
- **THEN** every emcee card has the neutral top border until they reveal the results, then blue for the winner and red for the others

### Requirement: Community verdict
The page of a battle with exactly two emcees SHALL have a Community tab beside the judges' tab showing each corner's stored vote count, its share as a percentage and a split bar. A battle with any other number of emcees SHALL show the judges without a Community tab.

#### Scenario: No votes yet
- **WHEN** a battle has no votes
- **THEN** both corners show 0 votes and the bar is split evenly

#### Scenario: Team battle
- **WHEN** a visitor opens a 2 vs 2 battle
- **THEN** the decision shows the judges and no Community tab

### Requirement: Community tally loading
Until the tally has loaded, the page SHALL NOT show counts. If it cannot be loaded, the page SHALL say so and offer to try again.

#### Scenario: Tally fails to load
- **WHEN** the tally cannot be loaded
- **THEN** no counts are shown and the visitor can try again

### Requirement: Voting from the battle page
A signed-in visitor SHALL be able to vote for a corner, see their pick marked, change it, or press it again to take it back. The counts SHALL update at once and be restored if saving fails. A signed-out visitor pressing a corner SHALL get the sign-in dialog and no vote SHALL be counted.

#### Scenario: Vote survives reload
- **WHEN** a signed-in visitor votes for a corner and reloads the page
- **THEN** their pick is still marked and counted

#### Scenario: Pressing both corners
- **WHEN** a signed-in visitor votes for one corner and then presses the other
- **THEN** their vote moves, and the total stays the same

#### Scenario: Signed-out press
- **WHEN** a signed-out visitor presses a corner
- **THEN** the sign-in dialog opens and the counts do not change

### Requirement: Transcript speaker names
A speaker naming two or more of the battle's emcees together SHALL be shown as that side, whatever the order of the members, and SHALL be a heading like an emcee. Emcee names SHALL match regardless of capitals, spaces and punctuation. A named speaker SHALL never be shown as a different emcee. Once any emcee or side is identified, a remaining placeholder speaker SHALL be taken as an emcee only when the battle has two voices.

#### Scenario: Sides in a team battle
- **WHEN** the verses of "Loonie/Abra vs Shehyee/Smugglaz" have the speakers "Loonie/Abra" and "Shehyee/Smugglaz"
- **THEN** they are headed "Loonie/Abra" and "Shehyee/Smugglaz", and none is headed with one emcee's name

#### Scenario: Team battle with one side identified
- **WHEN** a 2 vs 2 transcript has verses by "Loonie/Abra" and by "SPEAKER 03"
- **THEN** the "SPEAKER 03" verses are labelled "Host / others", not with an emcee's name

#### Scenario: Name spelled without its space
- **WHEN** the emcee is "John Delo" and the speaker is "Johndelo"
- **THEN** the verse is headed "John Delo"

### Requirement: Judges' score on the winner's card
When a battle has a recorded winner and judges' votes, the winning side's card SHALL show the judges' decision beside "Winner" as "Judges <votes for the winner>-<all other votes>", the same count the search description gives. When no judges' votes are recorded, when none went to the winner, or when no card shows a result, no score SHALL be shown. While Hide results is on and the visitor has not revealed the results, the score SHALL NOT be shown, also not while the page loads.

#### Scenario: Judged battle
- **WHEN** a visitor opens a battle Poison13 won against Keelan with 6 of 7 judges' votes
- **THEN** Poison13's card reads "Winner" and "Judges 6-1", and Keelan's card shows no score

#### Scenario: Unanimous decision
- **WHEN** all 5 judges voted for the winner
- **THEN** the winner's card reads "Judges 5-0"

#### Scenario: No judging data
- **WHEN** a visitor opens a battle with a recorded winner and no judges' votes
- **THEN** the winner's card reads "Winner" without a score

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a judged battle
- **THEN** no score is shown until they reveal the results

### Requirement: Suggesting a judges correction
The judges' tab of a battle that is not promo SHALL offer "Suggest a correction", with or without recorded judges. Its form SHALL let the visitor pick "A missing judge", any listed judge or "Something else about the judges", and describe the fix in free text of 1 to 1,000 characters. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending battle feedback item with the field `facts` whose content starts with the choice.

#### Scenario: No judges recorded
- **WHEN** a signed-in fan opens "Suggest a correction" on a battle without judges, writes "Batas voted for Loonie" and sends it
- **THEN** a pending battle feedback item with field `facts` and content "A missing judge: Batas voted for Loonie" is stored, and the form says it was sent for review with a link to the Feedbacks page

#### Scenario: Wrong vote
- **WHEN** a fan picks the listed judge Batas
- **THEN** the form shows who Batas voted for and the comment as listed now, and the sent content starts with "Judge Batas: "

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: Promo battle
- **WHEN** a visitor opens the judges' tab of a promo battle
- **THEN** no "Suggest a correction" is offered there

#### Scenario: Community tab
- **WHEN** the Community tab is open
- **THEN** the judges' "Suggest a correction" is not shown

### Requirement: Judges correction keeps hidden results hidden
While the page hides results, the judges correction form SHALL show "Hidden" as what is listed now for a judge, not their vote or comment.

#### Scenario: Results hidden
- **WHEN** results are hidden and the fan picks a listed judge
- **THEN** the form shows "Hidden" and no vote or comment
