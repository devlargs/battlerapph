# feedback-and-contact Specification

## Purpose
Defines how contact messages and content feedback reach the team, and how admins review them.

## Requirements

### Requirement: Submission service
Contact messages and feedback SHALL be submitted through a POST service that answers `{ success: true }` on success. It SHALL validate the body and apply the rate limits before any reCAPTCHA check. Both SHALL then need a valid reCAPTCHA token (score at least 0.3 when scored), failing with 400 "Captcha check failed. Please try again.". The caller's IP SHALL come from a header the hosting gateway sets, so a client-supplied `x-forwarded-for` cannot change which limit applies.

#### Scenario: Failed captcha
- **WHEN** a contact message has an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again."

#### Scenario: Feedback with a failed captcha
- **WHEN** a signed-in user sends valid feedback with an invalid reCAPTCHA token
- **THEN** the response is 400 "Captcha check failed. Please try again." and nothing is stored

#### Scenario: Over the limit skips the captcha check
- **WHEN** a submission arrives from a caller that has already reached its hourly limit
- **THEN** the response is 429 "Too many messages. Please try again later." and reCAPTCHA is not called

#### Scenario: Spoofed forwarding header
- **WHEN** an IP that sent 5 contact messages in the last hour sends another with a made-up `x-forwarded-for` header
- **THEN** the response is still 429

### Requirement: Contact messages
Anyone SHALL be able to send a contact message with first name and last name (each up to 100 characters), a valid email (up to 320) and a message (up to 5000). Five or more messages from one IP address within an hour SHALL be refused with "Too many messages. Please try again later."

#### Scenario: Sixth message in an hour
- **WHEN** an IP that sent 5 messages in the last hour sends another
- **THEN** the response is 429 "Too many messages. Please try again later."

#### Scenario: Bad email
- **WHEN** a contact message has an email without a domain
- **THEN** the message is refused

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

### Requirement: Contact inbox
Admins SHALL see contact messages filtered Active (default), Archived or All, view a message, and archive it; deleting a message SHALL work only for superadmins.

#### Scenario: Archiving
- **WHEN** an admin archives an active message
- **THEN** it moves to Archived

### Requirement: Previous editors credit
For a page, the API SHALL return up to 3 people who approved earlier feedback on it (skipping the newest approval, looking at up to 50 earlier ones), most recent first, with only their id and username. Only people whose current role is admin or superadmin SHALL be listed.

#### Scenario: Approver is still an admin
- **WHEN** an admin approved an earlier feedback on a page
- **THEN** that admin is listed among the page's previous editors

#### Scenario: Approver is no longer an admin
- **WHEN** the person who approved an earlier feedback now has role `user`
- **THEN** they are not listed among the page's previous editors

### Requirement: Line correction feedback
A line correction SHALL be feedback with page `verse`, the battle's id as page id, no field, and as content a JSON object with `lineId` (number), `lineUid` (string or null), `original` and `suggested`. The service SHALL refuse it with 400 when the content is not that shape, when `suggested` is empty or longer than 1,000 characters, or when it equals `original` once surrounding spaces are trimmed.

#### Scenario: Unchanged suggestion
- **WHEN** a line correction's `suggested` equals its `original`
- **THEN** the response is 400 and nothing is stored

#### Scenario: Malformed content
- **WHEN** verse feedback content is not JSON with `lineId`, `original` and `suggested`
- **THEN** the response is 400 and nothing is stored

### Requirement: Line correction matches the stored line
The service SHALL refuse a line correction with 409 "This line was updated since you opened it. Reload the page to see the new version." when the battle has no line with that uid (or that id, when the uid is null), or when that line's stored text is not `original`.

#### Scenario: Line changed since the page loaded
- **WHEN** a correction's `original` no longer matches the stored text of its line
- **THEN** the response is 409 with that message and nothing is stored

### Requirement: One pending correction per line per user
The service SHALL refuse with 409 "You already sent a correction for this line. It is waiting for review." when the same user already has a pending line correction for the same battle and line.

#### Scenario: Second correction of the same line
- **WHEN** a user with a pending correction of a line sends another for that line
- **THEN** the response is 409 with that message

### Requirement: Viewing a line correction
For line corrections the admin view SHALL show the battle, who sent them, and every correction of the row in transcript order as a side-by-side difference: the line as it was when the correction was sent on one side, the suggested text on the other, with the changed words marked. Each SHALL give the line's timestamp, speaker and round, and SHALL say when the line is hidden, when approving removes its rhyme tags and how many annotations point at it. On a narrow screen the two sides MAY stack. Opening the view SHALL take one request, whatever the number of corrections.

#### Scenario: Viewing a line correction
- **WHEN** an admin opens a pending line correction
- **THEN** the current line and the suggested line are shown side by side with the difference highlighted

#### Scenario: Line changed since it was sent
- **WHEN** a pending correction's line no longer reads the text it was sent for, or no longer exists
- **THEN** the view says so, shows what the line reads now, and does not offer to approve that correction

### Requirement: Approving a line correction
Approving a line correction SHALL, in one step, replace that line's text with the suggestion, remove that line's rhyme tags, count as a verse save (the battle's verse revision goes up by one), and mark the feedback approved. It SHALL be refused, changing nothing, when the line no longer exists or its text is no longer `original`, when the feedback is not pending, when its author changed the suggestion after the admin loaded it, or when the caller is not an admin.

#### Scenario: Approving
- **WHEN** an admin approves a pending correction of a line that still reads `original`
- **THEN** the line reads the suggestion on the site, its rhyme tags are gone and the feedback is approved

#### Scenario: Line changed before approval
- **WHEN** an admin approves a correction after the line was edited
- **THEN** the approval is refused, the line and the feedback are unchanged, and the admin is told the line has changed

#### Scenario: Non-admin
- **WHEN** a user with role `user` tries to approve a line correction
- **THEN** it is refused and nothing changes

#### Scenario: Suggestion changed before approval
- **WHEN** an admin approves a correction whose author changed the text after the admin opened it
- **THEN** the approval is refused, nothing changes, and the admin is told to reload to see the new text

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

### Requirement: Withdrawing feedback
The author of a pending feedback item SHALL be able to withdraw it, which marks it withdrawn. A withdrawn item SHALL stay stored and still count towards the feedback limits. Withdrawing an item that is not pending, or that belongs to someone else, SHALL be refused and change nothing.

#### Scenario: Withdrawing a pending correction
- **WHEN** a user withdraws their pending line correction
- **THEN** it shows as Withdrawn in their history and is no longer pending for admins

#### Scenario: Withdrawing a reviewed item
- **WHEN** a user tries to withdraw an item that was already approved
- **THEN** it is refused and the item stays approved

#### Scenario: Someone else's item
- **WHEN** a user tries to withdraw another user's pending feedback
- **THEN** it is refused and nothing changes

### Requirement: Withdrawn is final
A withdrawn item SHALL NOT change to any other status, and only a pending item SHALL become withdrawn. In the admin feedback list, Withdrawn SHALL be a status filter and badge, and a withdrawn item SHALL offer neither Reject nor Approve.

#### Scenario: Admin cannot approve a withdrawn item
- **WHEN** an admin tries to approve or reject a withdrawn item
- **THEN** it is refused and the item stays withdrawn

### Requirement: Feedback text is shown as text

The admin console SHALL show the current and suggested text of every feedback item (battle, emcee, league, venue and lyric line) as plain text, with changed words highlighted, and SHALL NOT interpret any markup in either text.

#### Scenario: Suggestion with markup

- **WHEN** an admin opens feedback whose suggested text is `<img src=x onerror="alert(1)">`
- **THEN** the review shows those characters literally and no script runs

#### Scenario: Nothing to compare against

- **WHEN** the current value is empty and the suggestion holds markup
- **THEN** the suggestion is still shown as plain text

### Requirement: Website contact form
The website SHALL offer a contact form with first name, last name, email and message that anyone, signed in or not, can send. It SHALL check the same limits as the service before sending (names up to 100 characters, a valid email up to 320, a message up to 5000, none empty), send it as a contact message, and show a confirmation once stored. The message then appears in the admin contact inbox.

#### Scenario: Sending a message
- **WHEN** a signed-out visitor fills in every field and sends the form
- **THEN** the message is stored as an active contact message and the form shows that it was sent

#### Scenario: Missing field
- **WHEN** a visitor sends the form with an empty message
- **THEN** nothing is sent and the form says what is missing

#### Scenario: Bad email
- **WHEN** a visitor enters an email without a domain
- **THEN** nothing is sent and the form says the email is not valid

#### Scenario: Over the limit
- **WHEN** the service answers 429
- **THEN** the form shows "Too many messages. Please try again later." and keeps what was typed

### Requirement: Contact page
The contact form SHALL have its own page at `/contact`, which also explains how to correct a transcript line and shows no email address. Its response SHALL be cacheable for 15 minutes.

#### Scenario: Linking to contact
- **WHEN** someone opens `https://battlerapph.com/contact`
- **THEN** the page is shown with status 200 and the contact form on it

### Requirement: No contact details in the address
The contact form SHALL NOT accept input or be sendable before the page is ready to send it as a contact message, so what a visitor types never ends up in a page address.

#### Scenario: Slow connection
- **WHEN** a visitor opens `/contact` and the page's script has not loaded yet
- **THEN** the fields and the send button are disabled

### Requirement: Avatar feedback

Emcee feedback MAY name the field `image` (the avatar). It SHALL carry either a picture (webp, jpeg or png, recognised from its bytes, at most 2 MiB) or a `https://` link of at most 2000 characters. No other feedback SHALL carry a picture. A picture SHALL be stored only after the feedback limits and reCAPTCHA pass.

#### Scenario: Not a picture

- **WHEN** a user sends avatar feedback whose picture is not a webp, jpeg or png file
- **THEN** the response is 400 and nothing is stored

#### Scenario: Picture on another field

- **WHEN** a user sends bio feedback with a picture
- **THEN** the response is 400 and nothing is stored

### Requirement: Reviewing avatar feedback

Admins SHALL see an avatar suggestion as the emcee's current picture next to the suggested one. Approving SHALL store the suggested picture as the emcee's picture and mark the feedback approved. When a linked picture cannot be downloaded, nothing SHALL change and the admin SHALL be able to approve with a saved copy of it.

#### Scenario: Approving an uploaded picture

- **WHEN** an admin approves an avatar suggestion sent as a picture
- **THEN** that picture becomes the emcee's picture on the site and the feedback is approved

#### Scenario: The linked site blocks the download

- **WHEN** an admin approves a linked picture whose site blocks the download
- **THEN** the emcee's picture and the feedback are unchanged and the review offers to upload a saved copy

### Requirement: Avatar suggestions in the own history

An avatar suggestion in the sender's feedback history SHALL show the suggested picture instead of its address.

#### Scenario: Own avatar suggestion

- **WHEN** a user who suggested an avatar opens their feedback history
- **THEN** that item shows the picture they sent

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

### Requirement: Reviewing feedback in place
When an admin accepts, approves or rejects a feedback, from its row or from its view, the admin feedback list SHALL update only that row's status and actions, without fetching the list again or showing a loader. A row whose line corrections were only partly reviewed SHALL stay pending with the corrections still waiting. The row SHALL keep its place even when it no longer matches the status filter, until the list is next fetched. Moving to a later page SHALL NOT skip items that were not on the pages already seen in that pass.

#### Scenario: Rejecting on the Pending list
- **WHEN** an admin rejects an item on the list filtered by Pending
- **THEN** that row shows rejected in the same place, the other rows do not change and the list is not fetched again

#### Scenario: Approving from the view
- **WHEN** an admin opens an item with View and approves it
- **THEN** the view closes and that row shows approved in the same place

#### Scenario: Next page after reviewing
- **WHEN** an admin reviews 4 of the 10 items on page 1 of the Pending list and opens page 2
- **THEN** page 2 starts with the pending item that followed the last row of page 1

#### Scenario: Coming back to a page
- **WHEN** an admin returns to page 1 of the Pending list after reviewing items on it
- **THEN** the list is fetched again and shows only pending items

#### Scenario: Partly reviewed row
- **WHEN** an admin approves five of a row's seven line corrections and leaves two for later
- **THEN** the row stays in place as pending and holds two lines

### Requirement: reCAPTCHA badge
The website SHALL show Google's reCAPTCHA badge only while a form the visitor can send through reCAPTCHA is open. At any other time the badge SHALL be invisible and out of reach of the pointer and the keyboard, even when reCAPTCHA was loaded earlier in the visit.

#### Scenario: Leaving the contact page
- **WHEN** a visitor opens the contact page and then goes to the battles page without a full page load
- **THEN** the badge shows on the contact page and is hidden on the battles page

#### Scenario: Closing a correction form
- **WHEN** a signed-in user opens a "Suggest a correction" form and closes it
- **THEN** the badge shows while the form is open and is hidden after it closes

#### Scenario: Coming back to a form
- **WHEN** a visitor returns to the contact page after the badge was hidden
- **THEN** the badge shows again

#### Scenario: Sending after the editor closes
- **WHEN** a signed-in user sends a lyric correction, which closes the line editor
- **THEN** the badge is hidden and the correction is still sent with a reCAPTCHA token

### Requirement: Updating a line correction
The author of a pending line correction SHALL be able to replace its suggested text, under the same rules as sending one: not empty, at most 1,000 characters, different from the line, and only while the line still reads as it did when the correction was sent. The item SHALL stay pending with its place in the lists, and updating SHALL NOT count towards the feedback limits. Updating an item that is not pending, is not a line correction or belongs to someone else SHALL be refused and change nothing.

#### Scenario: Updating
- **WHEN** a user updates their pending correction
- **THEN** admins see the new text on the same pending item

#### Scenario: Reviewed item
- **WHEN** a user updates a correction that was approved, rejected or withdrawn
- **THEN** it is refused and the item is unchanged

#### Scenario: Someone else's correction
- **WHEN** a user tries to update another user's pending correction
- **THEN** it is refused and nothing changes

### Requirement: Line corrections listed per sender and battle
The admin feedback list SHALL show the line corrections one user sent for one battle, with the same status, as one row, dated by the newest, saying how many lines it holds. Corrections by different users, of different battles or with different statuses SHALL be on different rows, and so SHALL corrections whose sender's account no longer exists. Every other kind of feedback SHALL keep one row per item. Filters, sorting, page size and the total SHALL count these rows.

#### Scenario: Seven corrections by one user
- **WHEN** a user has seven pending line corrections of one battle
- **THEN** the Pending list shows one row for them that says 7 lines, and the total counts one

#### Scenario: Two users
- **WHEN** two users each have pending corrections of the same battle
- **THEN** the list shows one row for each user

#### Scenario: Mixed statuses
- **WHEN** a user has three pending and two approved corrections of one battle and the list shows All
- **THEN** there is a pending row with 3 lines and an approved row with 2 lines

### Requirement: Reviewing line corrections together
The view of pending line corrections SHALL let the admin set each one to approve, reject or later, with approve preselected where the correction can still be applied and later where it cannot, and SHALL offer to set all of them at once. One button, naming how many it approves and rejects, SHALL apply every decision in a single request. Corrections set to later SHALL stay pending.

#### Scenario: Approving everything
- **WHEN** an admin opens a row with seven applicable corrections and presses the button without changing a decision
- **THEN** all seven lines read their suggestions, their rhyme tags are gone, the seven are approved and the verse revision went up by one

#### Scenario: Mixed decisions
- **WHEN** an admin sets one of seven corrections to reject and one to later, and applies
- **THEN** five lines change, one correction is rejected, and one stays pending

#### Scenario: Only rejections
- **WHEN** an admin applies a review that only rejects
- **THEN** no line changes and the verse revision stays the same

### Requirement: A review is applied completely or not at all
The approved lines of a review SHALL be applied as one verse save, so the battle's verse revision goes up by one. Nothing SHALL change when an approved correction's line has changed, its author changed the suggestion after the admin loaded it, a decided correction is no longer pending, or the caller is not an admin. The admin SHALL then be told why, and the view SHALL show the corrections as they are now.

#### Scenario: One correction changed meanwhile
- **WHEN** the author withdraws or edits one of the corrections while the admin reads them, and the admin approves all
- **THEN** no line and no correction changes, the admin is told why, and the view shows the current corrections

### Requirement: Unchanged lines are collapsed in a review
A review of line corrections SHALL NOT show lines without a correction. Each run of them SHALL be one collapsed marker saying how many lines it holds, which the admin can expand and collapse.

#### Scenario: Several lines
- **WHEN** an admin opens a row holding corrections of lines 3 and 40 of a 60-line battle
- **THEN** lines 3 and 40 are shown as differences, and three markers say 2, 36 and 20 unchanged lines

#### Scenario: Expanding unchanged lines
- **WHEN** the admin expands the marker between lines 3 and 40
- **THEN** those 36 lines are shown on both sides, without another request

### Requirement: Applying an event date correction
When a pending event facts correction is about the date and its text gives exactly one full date (month name, day and year in either order, or `YYYY-MM-DD`), its view SHALL offer "Apply and approve" and "Approve only". "Apply and approve" SHALL ask for confirmation, showing the event's date now and the new one, and on confirming SHALL set the event's date to the suggested one, change nothing else on the event, and then mark the feedback approved. "Approve only" SHALL only mark it approved. When the event cannot be saved, the feedback SHALL stay pending and the admin SHALL be told why. When the text gives no full date, several dates, a range of days or a date in numbers whose order is unclear, when the event already has that date, or when the event no longer exists, the view SHALL offer only "Approve", which changes nothing on the event.

#### Scenario: Applying the suggested date
- **WHEN** an admin opens a pending correction "Date: June 26, 2022" for the event Sinag, dated May 20, 2020, presses "Apply and approve" and confirms
- **THEN** Sinag's date is Jun 26, 2022, its name, league, venue, poster and note are unchanged, and the feedback is approved

#### Scenario: Date with a source
- **WHEN** the correction reads "Date: It was June 26, 2022, see the poster on Facebook"
- **THEN** "Apply and approve" is offered with Jun 26, 2022

#### Scenario: Approving without applying
- **WHEN** an admin presses "Approve only" on a date correction and confirms
- **THEN** the feedback is approved and the event keeps its date

#### Scenario: No single clear date
- **WHEN** the correction reads "Date: June 26-27, 2022", "Date: 06/07/2022" or "Date: sometime in 2022"
- **THEN** only "Approve" is offered

#### Scenario: Save refused
- **WHEN** the event cannot be saved while applying
- **THEN** the admin is told why and the feedback stays pending

### Requirement: One correction control
Every page of the website that takes corrections to its facts SHALL offer them with the same control: the words "Suggest a correction", the same icon and the same style, in a page header or a section head alike. The form it opens SHALL be titled "Suggest a correction".

#### Scenario: Same control on every page
- **WHEN** a visitor opens an emcee, event, tournament, venue or league page
- **THEN** its header offers "Suggest a correction", looking the same on each

#### Scenario: Header and section head
- **WHEN** a visitor opens an emcee page with a battle history
- **THEN** the control in the header and the one in the battle history's head look the same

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

### Requirement: Picking feedback for a bulk review
Every pending row of the admin feedback list SHALL have a checkbox, and the header SHALL have one that picks or clears every pending row on the page. Rows that are not pending SHALL NOT be pickable. With at least one row picked, the list SHALL say how many are picked and offer Accept, Reject and Clear. Changing page, status filter, sort or page size SHALL clear the selection.

#### Scenario: Picking every pending row
- **WHEN** an admin ticks the header checkbox on a page with 8 pending and 2 approved rows
- **THEN** the 8 pending rows are picked and the list offers to accept or reject 8

#### Scenario: Reviewed row
- **WHEN** an admin looks at an approved, rejected or withdrawn row
- **THEN** its checkbox cannot be ticked

#### Scenario: Changing page
- **WHEN** an admin picks rows and opens page 2
- **THEN** nothing is picked

### Requirement: One review before a bulk action
Bulk Accept and bulk Reject SHALL first open one review listing every picked row with what it is about, what was suggested (each line as it is and as suggested for line corrections) and what the action does to it, including any venue a venue correction would set. Nothing SHALL change until the admin confirms; cancelling SHALL change nothing and keep the selection.

#### Scenario: Cancelling the review
- **WHEN** an admin picks 10 rows, presses Accept and cancels the review
- **THEN** nothing changes and the 10 rows stay picked

#### Scenario: Reading before accepting
- **WHEN** an admin picks an avatar suggestion and an event date correction and presses Accept
- **THEN** the review shows both, saying the picture replaces the emcee's picture and the event's date becomes the suggested date

### Requirement: Applying a bulk review
On confirming, bulk Reject SHALL reject every picked row, all its corrections included, in one request. Bulk Accept SHALL do for each picked row what Accept on that row does, marking every item that only needs approval in one request and every battle's line corrections in one request. Reviewed rows SHALL update in place as single reviews do.

#### Scenario: Rejecting a page
- **WHEN** an admin picks 10 pending rows, presses Reject and confirms
- **THEN** all 10 show rejected in place, after one request

#### Scenario: Accepting facts corrections together
- **WHEN** an admin bulk-accepts 6 facts corrections that change no record
- **THEN** all 6 are approved in one request

### Requirement: Bulk review refusals are per row
Each picked row SHALL succeed or be refused on its own: a refused row stays pending and picked, the others are applied, and the admin SHALL be told how many were applied and which were refused, and why.

#### Scenario: One refused row
- **WHEN** an admin bulk-accepts 5 rows and one is a line correction whose line was edited since
- **THEN** 4 rows show approved, the line correction stays pending and picked, and the admin is told it was refused because the line changed

#### Scenario: Item no longer pending
- **WHEN** a picked item was withdrawn by its author before the admin confirms a bulk reject
- **THEN** it stays withdrawn, the other rows are rejected and the admin is told one was skipped
