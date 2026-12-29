# emcee-management Specification

## Purpose
Defines how admins list, create, edit and delete emcees in the console.

## Requirements

### Requirement: Emcee list
The Emcees page SHALL search by alias, filter All/Complete/Incomplete, sort by alias, first name, last name, number of accolades, picture, number of battles or total views, and show accolades, descriptions, other aliases, picture, each emcee's number of battles, total views and their win–loss record. The record SHALL be shown as "<wins>-<losses>" on one line in the normal text colour. An emcee's number of battles SHALL count every battle they are in, promo battles included, with a battle uploaded in parts counted once.

#### Scenario: Incomplete filter
- **WHEN** an admin filters by Incomplete
- **THEN** only emcees not marked complete are listed

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in three parts
- **THEN** their Battles column shows 1

#### Scenario: Record
- **WHEN** an emcee has 31 wins and 9 losses
- **THEN** their Record column shows "31-9"

#### Scenario: Sorting by the Accolades header
- **WHEN** an admin clicks the Accolades column header, then clicks it again
- **THEN** the list is ordered by number of accolades, and the second click reverses the direction

### Requirement: Emcee form
The emcee form SHALL require an alias and offer first and last name, short and long description, accolades and other aliases (added with Enter, duplicates ignored), picture, Facebook, Instagram, Spotify, Twitter/X and YouTube links, and a Complete switch. Blank text fields SHALL be stored as empty.

#### Scenario: Missing alias
- **WHEN** an admin saves an emcee without an alias
- **THEN** the form does not save

### Requirement: Most battles sort
The Emcees page SHALL offer a "Most battles" toggle that orders the list by number of battles, highest first, with ties ordered by alias A → Z, across all pages. It SHALL combine with the search and the Complete filter, and Clear filters SHALL turn it off.

#### Scenario: Most battles
- **WHEN** emcee A has 12 battles, emcee B has 30 and emcee C has none, and an admin turns on "Most battles"
- **THEN** the list shows B, then A, then C, with 30, 12 and 0 in the Battles column

### Requirement: Emcee list picture
The Emcees page SHALL show each emcee's stored picture, SHALL show the picture at their source link when there is no stored one, and SHALL leave the cell empty only when they have neither.

#### Scenario: Only a source link
- **WHEN** an emcee has a picture source link and no stored picture
- **THEN** their Image cell shows the picture at the source link

#### Scenario: Stored picture and source link
- **WHEN** an emcee has both a stored picture and a source link
- **THEN** their Image cell shows the stored picture

#### Scenario: No picture
- **WHEN** an emcee has neither
- **THEN** their Image cell is empty

### Requirement: No picture filter
The Emcees page SHALL offer a "No picture" toggle in its Advanced filters panel that lists only emcees with neither a stored picture nor a picture source link. It SHALL combine with the search, the Complete filter and "Most battles", and Clear filters SHALL turn it off. Saving a picture for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No picture
- **WHEN** emcee A has a stored picture, emcee B has only a picture source link and emcee C has neither, and an admin turns on "No picture"
- **THEN** only emcee C is listed

#### Scenario: Adding a picture while filtered
- **WHEN** an admin with "No picture" on adds a picture to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: No first or last name filter
The Emcees page SHALL offer a "No First/Last Name" toggle in its Advanced filters panel that lists only emcees whose first name, last name or both are empty. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed first or last name for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: Missing names
- **WHEN** emcee A has a first and last name, emcee B has only a first name and emcee C has neither, and an admin turns on "No First/Last Name"
- **THEN** only emcees B and C are listed

#### Scenario: Adding the names while filtered
- **WHEN** an admin with "No First/Last Name" on fills in both names of a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: No socials filter
The Emcees page SHALL offer a "No Socials" toggle in its Advanced filters panel that lists only emcees with no Facebook, Instagram, Spotify, Twitter/X or YouTube link. It SHALL combine with the search, the Complete filter and the panel's other toggles, and Clear filters SHALL turn it off. Saving a changed social link for a listed emcee while the toggle is on SHALL fetch the list again.

#### Scenario: No links at all
- **WHEN** emcee A has a Facebook link only and emcee B has no social links, and an admin turns on "No Socials"
- **THEN** only emcee B is listed

#### Scenario: Combined with missing names
- **WHEN** an admin turns on both "No First/Last Name" and "No Socials"
- **THEN** only emcees that miss a name and have no social links are listed, and the Advanced filters button shows the number 2

#### Scenario: Adding a link while filtered
- **WHEN** an admin with "No Socials" on adds an Instagram link to a listed emcee and saves
- **THEN** the list is fetched again and the emcee leaves it

### Requirement: Generate emcee details
The Emcees page SHALL offer a "Generate Details" action on each emcee to superadmins, only in a console running from the local dev server. It SHALL search the web for the emcee's first name, last name, short description, long description, and Facebook, Instagram, Spotify, Twitter/X and YouTube profiles, and SHALL save what it accepts without a further step. The action SHALL be disabled when none of those details is blank.

#### Scenario: Details found
- **WHEN** a superadmin on the local console clicks "Generate Details" on an emcee with only an alias, and a first name and an Instagram profile are found with enough confidence
- **THEN** both are saved, the row shows them, and the emcee's entry in the details queue names the details that were filled in

#### Scenario: Admin or hosted console
- **WHEN** the signed-in user is not a superadmin, or the console is a deployed build
- **THEN** the action is not shown, and a deployed build contains no code for it

#### Scenario: Nothing missing
- **WHEN** an emcee has every one of those details
- **THEN** the action is disabled and says why

### Requirement: Generation uses the superadmin's Claude subscription
The search SHALL run through Claude Code on the superadmin's computer with the Haiku model at medium effort, signed in with their own subscription. It SHALL NOT be billed to an API key set on that computer, and SHALL have no access to files, commands or connected accounts.

#### Scenario: API key on the computer
- **WHEN** the dev server's environment contains an Anthropic API key
- **THEN** the search still runs on the subscription

### Requirement: Only confident generated details
A generated detail SHALL be saved only when its confidence is at least 95% and it names a web page as its source. A social link SHALL also be a profile address on that platform, not a post, video, search or share link. Every other detail SHALL stay blank.

#### Scenario: Low confidence
- **WHEN** a Facebook profile is found with 80% confidence and a first name with 97%
- **THEN** only the first name is saved

#### Scenario: Not a profile
- **WHEN** the YouTube result is a link to a video
- **THEN** the YouTube link stays blank

#### Scenario: Not enough results
- **WHEN** no detail reaches 95%
- **THEN** the emcee is not changed and its entry in the details queue says nothing certain enough was found

### Requirement: Generated details never replace entered ones
Generating SHALL fill only details that are blank or "N/A" at the moment of saving, and SHALL leave the alias, accolades, other aliases, hometown, picture and Complete switch as they are.

#### Scenario: Existing description
- **WHEN** an emcee has a short description and details are generated
- **THEN** the short description stays as it was and only blank details are filled

#### Scenario: Entered meanwhile
- **WHEN** an admin saves a first name for the emcee while its details are being generated
- **THEN** that first name is kept

### Requirement: Generation progress and failures
Emcees SHALL be generated one at a time in the order they were added, and the action SHALL show whether an emcee is waiting or being generated, also after visiting another page of the console. A failure SHALL change nothing, SHALL be shown with its reason in the details queue, and SHALL not stop the emcees that are waiting.

#### Scenario: Several emcees
- **WHEN** a superadmin clicks the action on emcee A and then emcee B
- **THEN** A shows as "Generating" and B as "Queued", and B starts when A ends

#### Scenario: Claude is not available
- **WHEN** Claude Code is not installed or not signed in on the computer
- **THEN** the emcee is not changed and its entry says what is missing

### Requirement: Emcee total views
An emcee's total views on the Emcees page SHALL be the YouTube views of all their battles added up, promo battles included, counting every part of a battle uploaded in parts once. It SHALL be the same total the website shows, and SHALL be shown shortened, with the exact count on hover.

#### Scenario: Total views
- **WHEN** an emcee's battles have 4,321,321 YouTube views in total
- **THEN** their Views column shows "4.3m", and "4,321,321" on hover

#### Scenario: Views of a battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded in two parts with 100 and 40 views
- **THEN** their Views column shows 140

#### Scenario: No battles
- **WHEN** an emcee has no battles
- **THEN** their Views column shows 0

### Requirement: Most viewed sort
The Emcees page SHALL offer a "Most viewed" toggle in its Advanced filters panel that orders the list by total views, highest first, with ties ordered by alias A → Z, across all pages, and returns to page 1. It SHALL combine with the search, the Complete filter and the panel's other filters, and Clear filters SHALL turn it off. "Most viewed" and "Most battles" both set the order, so turning one on SHALL turn the other off.

#### Scenario: Most viewed
- **WHEN** emcee A has 50 views, emcee B has 190 and emcee C has none, and an admin turns on "Most viewed"
- **THEN** the list shows B, then A, then C, from page 1

#### Scenario: Switching from Most battles
- **WHEN** an admin with "Most battles" on turns on "Most viewed"
- **THEN** "Most battles" is off and the list is ordered by views

#### Scenario: Sorting by a column
- **WHEN** an admin with "Most viewed" on sorts by another column
- **THEN** "Most viewed" is off

### Requirement: Adding emcees to the details queue
While an emcee is being generated or waiting, the action on other emcees SHALL read "Add to queue" and SHALL add the emcee to the end of the queue. An emcee SHALL be in the queue at most once, and the action of one that is waiting or being generated SHALL open the details panel. Only one emcee SHALL be generated at a time, also with the console open in several tabs.

#### Scenario: Add to queue
- **WHEN** an emcee is being generated and the superadmin clicks "Add to queue" on two others
- **THEN** both show "Queued", and they are generated one after the other without another click

#### Scenario: Open from the row
- **WHEN** the superadmin clicks "Generating" or "Queued" on a row
- **THEN** the details panel opens

### Requirement: Details button and panel
While the details queue has emcees, every admin page of the local console SHALL show superadmins a floating button with how many are left. It SHALL open a panel, which does not block the page, listing each emcee with its state: the web search or page Claude is on and the elapsed time, its place in the queue, the details that were added, or why it failed. Deployed consoles and users who are not superadmins SHALL NOT see it.

#### Scenario: See what is happening
- **WHEN** a superadmin opens the panel while Claude reads a page on fliptop.com.ph for one emcee and two wait
- **THEN** the panel shows the first as reading fliptop.com.ph with the elapsed time, and the other two as waiting, in order

#### Scenario: Empty queue
- **WHEN** the details queue has no emcees
- **THEN** its floating button is not shown

### Requirement: Details and transcription queues side by side
The details queue and the transcription queue SHALL run independently. Their floating buttons SHALL NOT cover each other, and only one of the two panels SHALL be open at a time.

#### Scenario: Both queues in use
- **WHEN** a battle is being transcribed while an emcee is being generated
- **THEN** both floating buttons are visible and usable, and opening one panel closes the other

### Requirement: Managing the details queue
From the panel a superadmin SHALL be able to stop the emcee being generated, remove a waiting one, retry one failed emcee or all of them, open a finished emcee's form to review it, and clear the finished and failed entries. Stopping or removing SHALL save nothing for that emcee, and the queue SHALL go on with the next one. An emcee whose details are being saved SHALL NOT be stoppable.

#### Scenario: Stop the current emcee
- **WHEN** a superadmin stops the emcee being generated while another waits
- **THEN** the search ends, nothing is saved for the first, it leaves the queue and the next one starts

#### Scenario: Retry
- **WHEN** a superadmin retries a failed emcee
- **THEN** it goes to the end of the queue as waiting

#### Scenario: Review
- **WHEN** a superadmin clicks "Review" on a finished emcee from any page
- **THEN** the Emcees page opens with that emcee's Update form, showing the saved details

### Requirement: Interrupted details queue resumes
The details queue SHALL survive a page reload and closing the tab: when the console is open again, the waiting emcees continue and an interrupted one starts over. While the local search service is unreachable or busy, the emcee SHALL wait and be tried again by itself instead of failing.

#### Scenario: Reload
- **WHEN** the page is reloaded while one emcee is being generated and two wait
- **THEN** the three are still in the queue and the first starts over by itself

#### Scenario: Dev server restarts
- **WHEN** the dev server stops during a search and comes back
- **THEN** no emcee is marked failed and the queue goes on from the interrupted one

### Requirement: Most accolades sort
The Emcees page SHALL offer a "Most accolades" toggle in its Advanced filters panel that orders the list by how many accolades each emcee has, highest first, with ties ordered by alias A → Z, across all pages, and returns to page 1. Every accolade SHALL count as one, whatever it is for.

#### Scenario: Most accolades
- **WHEN** emcee A has 1 accolade, emcee B has 3 and emcee C has none, and an admin turns on "Most accolades"
- **THEN** the list shows B, then A, then C

#### Scenario: Same number of accolades
- **WHEN** two emcees have 2 accolades each and "Most accolades" is on
- **THEN** they are listed by alias A → Z

#### Scenario: Accolades edited
- **WHEN** an admin adds an accolade to a listed emcee while the list is ordered by accolades
- **THEN** the list is fetched again in the new order

### Requirement: Most accolades with other filters
The "Most accolades" toggle SHALL combine with the search, the Complete filter and the panel's other filters, and Clear filters SHALL turn it off. Only one of "Most accolades", "Most battles" and "Most viewed" SHALL be on at a time.

#### Scenario: Switching from Most battles
- **WHEN** an admin with "Most battles" on turns on "Most accolades"
- **THEN** "Most battles" is off and the list is ordered by number of accolades
