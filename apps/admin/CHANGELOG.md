# Changelog

## [Unreleased]

## [0.15.0] (2027-01-02)

- fix: on the Battles page, promo battles now show **Judging** greyed out instead of leaving it out, so the buttons line up from row to row
- feat: the verse editor has a **Collapse all** button that folds every speaker's lines into one row each, so you can see the whole battle at a glance. Press it again (**Expand all**) to open them. The toolbar is also tidier: undo, **Add line**, **Generate verse range** and search are on the first row; collapsing, the columns to show and the multi tools are on the second. The two **Manage** buttons are now gear icons beside **Speakers** and **Rounds**
- feat: on the Battles page, every action is now a button in the row, each with its own colour, so there is no **More** menu to open. **Edit verses** is now called **Verses**. **Mark verses complete** moved to the verse editor, next to **Save**
- feat: in the verse editor, a line or highlighted text can now point to a verse group of any battle, like Mhot's "12 month bars". Highlight the text, pick **Verse group**, and every group is listed right away. Type any part of its name, its emcee or its battle to find it; "12-month-bars" and "bars mhot" both work. The label on the line then shows the group's name and battle instead of a code
- fix: when something stops the verses from saving, the verse editor now shows you where. The message names the line and what is missing, and **Save** scrolls to that line and opens its references with the empty fields marked. When the editor saves by itself, press **Show me** beside the save status instead. Lines and verse groups with an unfinished reference have a red border, and the red label says what is missing. A highlight reference can only be added once it is filled in
- feat: in the verse editor, an emcee can now be referenced only once per battle. If you highlight text and pick an emcee that was already referenced, a message says so and names the line, and the reference cannot be added. Repeated references from before stay until you delete them
- feat: the verse editor now finds multis for you, at the start, middle and end of lines. Press **Review multis** to see every line of the battle that has one, with all its multis highlighted together. A multi that says “rhymes with line 129” is at least 95% certain, and **Approve all “rhymes with”** approves all of those at once. “May rhyme with” has the same vowels but can be chance: **Approve** next to it saves it together with what it rhymes with, or tick several (**Select all** and **Deselect all** are above the list) and approve them together. Point at a multi's rhyme to see the words that rhyme stand out, and press **Edit** to fix its syllables, sounds or colours. The list stays open until you are done, and nothing is saved or shown on the website until you approve it. **Save** opens the list when a line you changed has a multi. To check only some lines, select them and use **Find multis**
- feat: the new **Multi Sounds** page lists how words are split and said in a multi, for words that are not said as they are spelled, like imagery (I-I-I) and blades of chaos (E-O-E-O). Draft multis and the **Highlight multis** form use it. When you correct a multi, tick **Remember** to add the word there
- feat: a saved multi can now be edited. Open the line's rhyme window and press the pencil next to it
- fix: changing the words of a line that has a multi no longer stops the verses from saving. The multi stays on its syllables, and is removed if they are gone
- feat: the Verses page is now part of the Battles page, so each battle is in one list only. Every row shows its verse status and has **Edit verses** and **Update**; **Judging**, **Publish**, marking the verses complete, **Feature** and **Delete** are under **More**. **Advanced filters** can now pick the verse status, complete or incomplete verses, and battles with or without a video. The list starts with the battles updated last. Old links to the Verses page open Battles. Column widths and hidden columns you had set on these two pages start over once
- feat: the verse editor now saves by itself. Edit a line's text, time, speaker or round, and everything in the editor is saved one second after you stop typing, or right away when you leave the page. The top of the page says **Saving…**, **All changes saved** or why it could not save. On a published battle the edit goes live without clicking **Save**. Deleting, hiding or moving lines alone still needs **Save**, and **Cancel** is now called **Close**
- fix: in the verse editor, you can now see which lines are already in Judging. Each one has a green gavel, a collapsed speaker says **Moved to judging**, and selecting them shows **Moved to judging** instead of offering **Move to judging** again. This also works when you pick Judging with **Set round**. To split or merge judges afterwards, use **Make one judge**
- feat: on the New Uploads page, clicking an upload's title now plays it in the floating video player, like on the Battles page, so you stay on the list. Ctrl-click or middle-click still opens it on YouTube
- feat: you can now add a venue without leaving the Events page. In the **Location** field of the event form or of **Add multiple**, type the venue and pick **Add “…” as a new location** at the bottom of the list (or **Add a new location**). Fill in the address and province, and the new venue is saved and picked for that event. Add its picture, map and contact details on the Locations page later
- feat: each row of the Events page now has an **Add battles** button (superadmins). It opens **Add multiple battles** with that event already picked, so you no longer go to the Battles page and look the event up again. Battles you had already put in the list stay there

## [0.14.0] (2026-12-29)

- fix: on the Feedback page, accepting one row and then another before the first finished now keeps both **Accept** buttons loading until each is done. Before, the first button stopped loading as soon as you accepted the second row
- feat: the Feedback page can now accept or reject many items at once. Tick the pending rows you want (the header box picks every pending row on the page), press **Accept** or **Reject**, and check the one review that lists what each item suggests and what will change. Nothing happens until you confirm. An item that cannot be applied stays pending and ticked, and you are told why
- feat: **Add multiple** on the Events page no longer needs a location, date or picture for each event, so you can add the names now and fill those in later. The events are saved as not complete and stay off the website until you switch **Complete** on, which needs a location and a date
- feat: an event can now have a **Video playlist**, in the event form and in **Add multiple**. When you add battles with **Add from video playlist**, the playlist field is filled in with the event's playlist
- fix: pasting a Google Maps snippet for a venue whose name has an apostrophe (like Yam's Pool) now keeps the whole map address instead of cutting it off, and a cut-off map address is refused with a message asking you to paste the snippet again

## [0.13.0] (2026-12-29)

- feat: you can now block an abusive user. On the Users page, click **Block** and confirm: they are signed out on every device right away and cannot sign in again. Blocked accounts show a red **Blocked** mark, and **Unblock** lets them back in. Admins can block users; superadmins can also block admins
- feat: when a fan's event or battle correction names a venue we already have, **View** on the Feedback page now has an **Apply and approve** button. It changes the event's venue and approves the feedback in one step. **Approve only** leaves the event as it is, and **Accept** in the list also applies the venue. A venue we do not have yet still has to be added by hand
- feat: fans can now send corrections about a league. **View** shows the league's current details next to what the fan says is wrong, and approving only marks the feedback approved, so fix the league in its form
- feat: the Emcees page can now be sorted by how many accolades each emcee has. Click the **Accolades** header, or turn on **Most accolades** in **Advanced filters** to see the most decorated emcees first
- feat: a founder who is also an emcee can now be linked to that emcee in the founder form, and the Founders list shows who is linked

## [0.12.0] (2026-12-29)

- feat: when a fan's event correction gives a new date, **View** on the Feedback page now has an **Apply and approve** button. It changes the event's date and approves the feedback in one step, so you no longer edit the event yourself. **Approve only** leaves the event as it is, and **Accept** in the list also applies the date
- feat: fans can now send corrections about a battle's judges. They arrive as battle facts corrections, and **View** lists the recorded judges and who each one voted for
- fix: the transcription queue no longer stops when you leave the Mac alone. It could fall asleep in the few seconds between two battles once the screen was off. It now stays awake until 2 minutes after the last battle. The screen can still turn off, but keep the lid open

## [0.11.0] (2026-12-28)

- feat: a fan's line corrections of one battle are now one row on the Feedback page, which says how many lines it holds. **View** shows only the corrected lines side by side, with the unchanged lines collapsed. Set each line to approve, reject or later, then save them all with one button. **Accept** and **Reject** on the row act on all its lines at once
- fix: approving a line correction now stops if the fan changed the text after you opened it, so only the text you read goes live
- fix: the browser tab now says **Battle Rap PH Admin** instead of "Vite + Mantine App"
- fix: a syllable in a multi can now run from one word into the next. On "iyong stilo" you can type **i-yongs-ti-lo** (I-O-I-O) so it rhymes with "pustiso". Before, the form said that the line does not have these syllables
- feat: superadmins can now change their own password. On the Users page, click **Set password** on your own row. You stay signed in
- feat: the verse editor now has a **Deselect all** button in the bar under the lines. It appears once a line is selected and clears the whole selection in one click. Pressing Escape does the same
- feat: superadmins can now add several events at once with **Add multiple** on the Events page. Pick the league once, paste one event per line with its date at the end ("Ahon 15 - Dec 14, 2024"), pick each event's location and create them all. Each event can still have its own league and picture link. If one is refused, for example because its name is taken, it stays in the list with the reason
- feat: the event form has a new **Date is an estimate** switch. Turn it on to add "Event date is an estimate; no publicly available source fully confirms it." to the note, so you no longer have to type it. Turn it off to remove it. The rest of your note stays as it is
- feat: the Feedbacks page now receives corrections to an emcee's battle history. **View** shows the emcee's battles next to what the sender says is wrong. Approving only marks it approved, so fix the battle or event yourself
- feat: **Add multiple** now shows the whole poster of the event you picked beside the lineup, so you can read it while you type. Before, you had to hover a small picture
- feat: the **Event** dropdown now shows each event's picture beside its name, and the picture of the event you picked. Hover a picture to see it large and check that it is the right event. This works in the battle form and the verse editor, and in the dropdown's list everywhere
- style: in **Add multiple**, a battle that was just created now shows a green **Created** mark, then slides out of the list while the battles below move up. Before, it vanished at once, as if it had been deleted
- feat: the Events page now shows how many **Battles** each event has and, under **Videos**, how many of them have a video: 3/10 means 3 of 10 battles. **Advanced filters** has a new **Battle videos** dropdown to list the events with no battles, no videos, some videos missing or all videos added. A battle uploaded in parts counts as one
- feat: **Add multiple** on the Battles page can now fill the list from a YouTube playlist. Turn on **Add from video playlist**, paste the playlist's link and click **Get battles**: every battle is added with its emcees, name and video. Videos that are not battles or are already on the site are left out, and you see which. Nothing is saved until you check the list and create the battles
- feat: in **Add multiple**, a YouTube link turns into a clickable link once you enter it. Click it to watch the battle in the floating player while you pick the winner, or click the pencil to change it
- feat: in **Add multiple**, you can now mark one battle as the **Main event**. The switch disappears from the other battles until you turn it off. If the event already has a main event, the window tells you which battle it is
- feat: you can now change an event's **League** when you update it. The event's battles move to the new league too. Creating an event no longer asks you to confirm, because the league is no longer permanent
- feat: events now have an optional **Note**. Write one when you create or update an event, for example to say that the exact date is not known, and visitors see it on the event's page. Clear it to remove it
- fix: editing the verses of a **Published** battle no longer puts it back to **In Progress**. It stays Published until you click **Unpublish** or remove every line
- feat: a new **New Uploads** page lists battles from the FlipTop and Motus Battle YouTube channels that are not on the site yet, checked every hour. The menu shows how many are waiting. **Add battle** opens the form with the name and video already filled in, and the upload leaves the list once the battle is saved. **Dismiss** hides one you do not want to add; turn on **Show dismissed** to restore it
- feat: **Generate verse range** in the verse editor now replaces the lines already in the range you pick, so you can redo a bad part. The form tells you how many lines will be replaced before you start. Lines outside the range stay, you can undo it, and nothing is stored until you click **Save**

## [0.10.0] (2026-12-27)

- feat: in **Add multiple** on the Battles page, a pasted name that is not in the database now has an **Add Emcee** button under its error. One click creates the emcee with that name and fills them in on every battle in your list. The emcee is saved right away, so if you add one by mistake, delete it on the Emcees page
- feat: deciding a tournament's final or a semifinal now adds the accolade to each emcee by itself: 🏆 Champion, 🥈 Finalist or 🥉 Semi-Finalist, with the tournament's name. Changing or clearing a result, renaming the tournament or deleting it updates them, and accolades you typed yourself stay as they are

## [0.9.0] (2026-12-27)

- feat: tag multis by how they sound instead of picking colours. Turn on **Highlight multis** in the verse editor and highlight a multi, for example "nong panama ng munti dyan". The syllables and their sounds (O-A-A-A-A-O-I-A) are filled in for you; correct them if needed and press Enter. Multis that rhyme get the same colours, matched from the last syllable back, so "daw tong Keelan" (A-O-I-A) takes the last four. The form tells you which line it rhymes with, a new rhyme gets colours that are not used nearby, and you can still change a colour by hand. Multis you already tagged keep their colours and new ones match them too
- feat: the verse editor now shows each line's multi-syllable rhymes on the line itself. Every tagged syllable is marked in its colour, so you can check your multis and compare them with the lines around them without opening the rhyme window. The marks change as soon as you add or delete a rhyme
- fix: a multi-syllable rhyme is now placed where its syllables are closest together. Typing **ng-mun-ti-dyan** colours "ng munti dyan", not the "ng" at the end of an earlier word such as "sinabing"
- feat: each speaker in the verse editor now has their own colour, shown as a line at the left edge of the list. The line breaks where the speaker changes, so you can see the divisions while scrolling. The arrow that collapses a speaker's lines is still there
- feat: the play button of each line in the verse editor now also pauses. The line being said shows a pause button; click it to stop the video. A play button always plays from its line's own time, also on the line you just paused
- feat: **Advanced filters** on the Verses page has a new **Has video** switch that lists only battles with a YouTube video. Pick the status **Empty** and turn it on to see the transcripts you can work on now. It also works with the search, All/Complete/Incomplete and **Most Viewed**
- feat: record a battle's judging from its transcript. In the verse editor, select everything one judge says and click **Move to judging**, do the same for the next judge, and save. **Judging** on the Verses page then opens with one card per judge, the comment already filled in and a link to that moment in the video, so you only pick who the judge was and who they voted for. Comments you have not filled in yet stay for next time
- feat: the **Judging** window has a new layout. One field finds emcees and other judges together and can add a new name, a click moves the vote, and saved judges can be corrected in place instead of being removed and added again. Comments are now plain text, as the website shows them
- fix: in the verse editor, the bar for the selected lines now has its own place under the list, so it never covers a line. It no longer needs to be dragged out of the way
- style: the Battles list no longer marks battles with no video with a **No video yet** badge. Their names are plain text, and the blue links are the battles with a video
- style: the buttons, filters and search box above every list are now the same height and line up. **Clear Filters** is now a proper button next to them
- feat: **Generate Details** on the Emcees page now has a floating **Details** button and panel, like **Generate Verse**. Open it to see what Claude is searching for or which site it is reading, how long it has been at it, who is next, which details were added, and why one failed. While one emcee is running, the button on the others reads **Add to queue**. You can stop, remove and retry emcees, and **Review** opens a finished one in the update form. The queue goes on while you use other pages and survives a reload
- feat: the Emcees page now has a **Views** column with the total YouTube views of each emcee's battles, the same total the website shows. Hover over it for the exact count, or click the header to sort. **Advanced filters** has a new **Most viewed** switch that lists the emcees with the most views first. It replaces **Most battles** while it is on, and works with the search and the other filters
- style: the **Record** column on the Emcees page now shows plain wins-losses, for example 31-9, instead of green and red letters
- feat: superadmins running the console on their own computer get a **Generate Details** button on every emcee. It uses your own Claude subscription to search the web for the emcee's first and last name, short and long description, and Facebook, Instagram, Spotify, Twitter/X and YouTube profiles, then saves what it is at least 95% sure of. Anything less certain stays blank, and details you already entered are never replaced. The deployed console does not show the button
- feat: hover over a battle's **Youtube Views** on the Battles or Verses page to see the exact count, for example 4,321,321 instead of 4.3m
- feat: every table now has a **Columns** button at its top right, where you can untick the columns you do not need. The button shows how many are hidden, and **Show all columns** brings them back. Each table remembers your choice in this browser, also after you open another page or reload
- feat: the Verses page now lists the most recently updated battles first, so the ones you just worked on are at the top. In **Advanced filters**, the Empty, In Progress and Published switches are now one **Status** dropdown where you can pick several, and a new **Most Viewed** switch lists the battles with the most YouTube views first. Use them together, or with the search and All/Complete/Incomplete
- fix: **Generate Verse** no longer stops partway through a long video. The transcriber could get stuck on one line and repeat it until the end, so a 35-minute battle came out with only its first 18 minutes. It now goes on to the end, and is faster. If a minute or more of a video still gets no lines, the **Queue** list tells you which part, for example "No lines from 17:56 to 35:25"
- feat: superadmins running the console on their own computer get a **Generate verse range** button in the verse editor. Give a start and an end time and that part of the video is transcribed and added to the transcript in the right place, for example to fill in a missing ending. The start is already set to your last line, and an empty end means the end of the video. Your own lines and unsaved edits stay, you can undo it, and nothing is stored until you click **Save**

## [0.8.0] (2026-12-26)

- fix: **Generate Verse** on the Verses page is now disabled for battles with no YouTube video yet, since there is nothing to transcribe. Hover over it to see why. It works again once you add the video
- feat: superadmins get an **Add multiple** button on the Battles page, to add a whole event card at once. Pick the event, paste the lineup with one battle per line ("Plazma vs Nasha"), and each line becomes a battle with its emcees and name filled in. Click each winner, or Promo, and create them all together. YouTube links are optional. If a battle cannot be saved, the others still are, and that one stays with the reason. Closing the window keeps your list
- feat: **Advanced filters** on the Battles page has a new **No video yet** switch that lists only battles with no YouTube video, promo battles included. Use it with **No winner yet**, the search and All/Complete/Incomplete. A battle leaves the list once you add its video
- feat: the **Create Battle** and **Update Battle** forms now have a **No YouTube video yet** switch, so you can record a battle and its winner before the video is out. The Battles page marks it **No video yet**; when the video is released, update the battle, switch it off and add the link
- fix: the calendar in the **Update Event** form now opens on the month of the event's date, with the day marked. Before, it always opened on the current month, so the selected date was out of sight
- feat: you can now type in the **Province** field of the location form to find a province, and press Enter to pick the first match. A location no longer saves without a province
- feat: you can add a location that is not on Google Maps. Both map fields are now marked optional, and typing **N/A** in them counts as no map. **Phone** and **Email** now start as N/A, so you only fill them in when you have them
- feat: the Events page now has the **Advanced filters** button, with a **No main events yet** switch that lists only events with no main event set. Use it with the search and All/Complete/Incomplete. An event leaves the list once you set its main event
- feat: **Advanced filters** on the Emcees page has two new switches. **No First/Last Name** lists emcees missing a first name, a last name or both. **No Socials** lists emcees with no Facebook, Instagram, Spotify, Twitter/X or YouTube link. Use them together, or with the search and the other filters
- feat: every event on the Events page now has a **View battles** button that lists its battles. Set one as the **main event** there, replace it or remove it. The table has a new **Main Event** column, and the Create Battle and Update Battle forms have a **Set this battle as main event** switch. An event has one main event at most, so setting another replaces it. Moving a battle to another event switches it off
- feat: the **Event** picker in the Create Battle and Update Battle forms now lists the newest events first, by event date, instead of A to Z. Events with no date are at the end
- fix: when YouTube refuses downloads for a while ("Sign in to confirm you're not a bot"), the **Generate Verse** queue now pauses instead of marking every remaining battle as failed. The battles keep their place, and the queue tries again by itself after 15 minutes, then 30, then every hour. The **Queue** button and its list show that it is paused and until when, with **Try now** to skip the wait. A Mac stays awake during the pause too. Battles that already failed can be queued again with **Retry failed**
- feat: the **Create Battle** form no longer has the **Complete** switch, since a new battle still needs its verses. You can still mark a battle complete when you update it
- feat: the Verses page now shows each battle's **Youtube Views** and lists the most viewed battles first, also while you search or filter. Click any sortable column header to change the order; Clear Filters brings this one back
- feat: the verse editor now has two tabs, **Lyrics** and **Hidden lyrics**, each with its number of lines. Hiding a line moves it out of Lyrics, so you can ignore it completely: search, dragging, verse groups, collapsed speakers and the line that follows the video skip it. Open Hidden lyrics to check hidden lines or show them again; they return to their place
- feat: the Verses page now has the **Advanced filters** button, with switches for **Empty**, **In Progress** and **Published**. Turn on one or more to list only battles with those statuses, together with the search and All/Complete/Incomplete
- feat: superadmins running the console on their own computer get a **Generate Verse** button on battles with status Empty in the Verses list. It listens to the battle's YouTube video on that computer and writes a first draft of the lines, each with its time in the video, then saves them like the editor does. The battle becomes In Progress, every line has the speaker "Unassigned" and no round, and nothing is published. It never replaces lines a battle already has. The deployed console does not show the button
- feat: **Generate Verse** now works in the background, so you can keep using the console, on any page, while a battle is transcribed. While one is running, the button on the other battles reads **Add to queue**: line up as many as you like and they are transcribed one after the other. A floating **Queue** button shows how many are left and opens the list, where you can see the step in progress, stop or remove a battle, retry failed ones and open finished ones in the editor. A failed battle does not hold up the rest, and the queue continues after a page reload or a restart of the dev server. A Mac does not fall asleep by itself while it is transcribing

## [0.7.0] (2026-12-25)

- feat: in the verse editor you can now hide a line instead of deleting it, with the eye button on the line or **Hide** for all selected lines. A hidden line stays in the editor, dimmed and marked **Hidden**, and keeps its speaker, round, time, rhyme tags and references. After you save, it no longer appears on the website, in the app or in search until you show it again
- feat: accepting or rejecting a feedback no longer reloads the Feedback list. Only that row changes to its new status and stays in its place, so you can check one item after another. Reviewed rows leave the Pending list the next time it loads, and the next page never skips an item you have not seen
- fix: when you split a rhyme phrase in the verse editor, its syllables now start with the colours in order (first syllable red, second blue, third green and so on) instead of all red. You can still change each one
- feat: in the verse editor, two or more lines in a row by the same speaker can now be collapsed into one row with the arrow beside the first line's number, and expanded again. Selecting the collapsed row selects all of its lines, so **Set speaker**, **Set round** and verse groups apply to the whole part. Searching for a hidden line or opening its verse group expands it by itself
- fix: in the verse editor you can now drag from one line down (or up) to another, starting anywhere on the line including its text, to select every line in between. The list scrolls along when you reach its edge or use the wheel. Before, the highlight stayed stuck in the line it started in. Dragging within one line still highlights words for a reference
- feat: while the battle video plays in the verse editor, the highlighted and ticked line now follows it and the list scrolls along, so **Set speaker** and **Set round** are always ready for the line being said. Lines you select yourself stay selected, the highlight waits while you use the bar, and the list stays still while you type
- fix: **Set speaker** and **Set round** in the verse editor now clear after each use, so the same choice can be applied again to the next line
- feat: the verse editor now has **Intro**, **Judging** and **Results** next to the numbered rounds, in running order (Intro, R1, R2, R3, Judging, Results), so the host's introduction no longer has to go under round 1. **Manage rounds** takes a number or one of these names, and a verse group's round is picked from the same list
- feat: pending rows on the Feedback page now have an **Accept** button next to Reject and View. It asks you to confirm, then approves the item right from the list, the same way the review does (a lyric line correction shows the current and suggested line in the confirmation)
- feat: every table's columns can now be resized: drag the right edge of a column header (or focus it and use the Left and Right arrow keys). The console remembers the widths per table in your browser, and double-clicking an edge puts the table back to automatic widths
- feat: the extra list toggles now live in one **Advanced filters** button next to All/Complete/Incomplete, all as the same switch, with a number showing how many are on. **No winner yet** (Battles) and **Most battles** (Emcees) moved there, and Emcees gets a new **No picture** toggle that lists emcees with no stored picture and no picture link
- feat: saving an emcee or event picture also stores small copies, so the website loads faster

## [0.6.0] (2026-12-24)

- feat: fans can now suggest an emcee's picture; the feedback view shows it next to the current one, and approving it puts it on the emcee. If a linked site blocks the download, you can upload a saved copy instead
- fix: the Emcees table now shows a picture for emcees whose picture is only saved as a link, instead of an empty **Image** cell
- feat: a tournament is now marked complete by itself when its final gets a winner, and goes back to ongoing when that winner is removed
- feat: venues now have a separate Google Maps link, and the map embed address no longer accepts a share link that would show an empty map on the website
- feat: saving a venue picture also stores a small copy, so venue cards on the website load faster
- fix: uploaded pictures are now named after the emcee, event, league or venue they belong to, so browsing or pasting a picture asks for the name first if it is still empty

## [0.5.0] (2026-12-24)

- feat: fans can now suggest a correction to a venue's facts; the feedback view shows the venue's current facts next to the suggestion (approving only marks it approved)
- feat: fans can now suggest a correction to a tournament's facts; the feedback view shows the tournament's current facts next to the suggestion (approving only marks it approved)
- feat: event corrections from the website show the event's current name, league, date, venue and poster next to the suggestion; approving one only marks it approved, so you fix it in the event form
- feat: battle facts corrections from the website (a wrong date, league, venue, winner or video) show the battle's current facts next to the suggestion; approving one only marks it approved, so you fix the fact in the battle or event form
- feat: battle lineup corrections from the website show the battle's current emcees next to what the sender says is wrong; approving one only marks it approved, so you fix the emcees in the battle form
- fix: feedback reviews now always show suggested text exactly as it was typed, so a suggestion can never run anything in the console
- feat: feedback the sender withdrew shows as **withdrawn**, has its own filter, and can no longer be approved or rejected
- feat: lyric line corrections sent from the website show the current and suggested line side by side, and approving one fixes the line on the site

## [0.4.0] (2026-12-24)

- fix: in the battle form, the **Promo** and **Complete** switches now only toggle when you click the switch itself, not anywhere along their row or on their label and description
- feat: the **Battle Type** can now be changed when updating a battle, so a battle saved with the wrong format can be fixed in place: pick the new type and match the emcees and winners to it. Changing it removes the battle's judging, and a battle in a tournament bracket keeps its type
- feat: a new **1 on 1 on 1 (3-way)** format when adding a battle, for three-way battles: pick three emcees and one winner. Judging asks each judge for one vote
- feat: every list page now shows **Total Results** below the page numbers: how many records match the current search and filters across all pages
- feat: opening an address the console doesn't know now shows a proper **Page not found** screen (inside the console, with the sidebar, when you're signed in) naming the address, with Go back and Open Emcees, instead of the "Unexpected Application Error / Hey developer" screen. A page that crashes shows **This page hit an error** with the message and a Reload page button

## [0.3.0] (2026-12-23)

- feat: the Emcees list shows how many battles each emcee has (a battle uploaded in parts counts once) in a new Battles column, and a **Most battles** toggle next to the All/Complete/Incomplete filter puts the emcees with the most battles first; the Battles column header can also be clicked to sort

## [0.2.0] (2026-12-23)

- feat: the Battles list can be sorted by YouTube views by clicking the Youtube Views column header: the first click puts battles with no views at the top, the second puts the most-viewed first
- feat: a tournament can record the **year it commenced** (just the year, since tournaments run all year round). Set it in the tournament form; it shows in a Commenced column on the Tournaments page and under the name on the bracket page
- feat: a tournament's bracket is now drawn like a tournament poster: the left bracket and right bracket meet at the Finals in the middle, with lines showing who moves on where. The match form says which bracket, round and match you are editing, and calls the sides Top and Bottom as they appear on the bracket
- feat: new **Tournaments** page for single-elimination brackets like Isabuhay. Create a tournament (league, 1v1 or 2v2, 4 to 32 entrants, poster), then open its bracket: pick each opening match's emcees, bind the battle that settled a match and pick its winner. Winners move into the next round by themselves until the champion is crowned. A match can be decided before its video is out; a battle with a result sets the winner for you, and a match locks once the next round has used its winner
- feat: the Verses page has one **Edit verses** button instead of separate Lines and Update buttons. It opens the full verse editor, which now also works for battles with no lines yet and has an **Add line** button. The old Lines pop-up is gone: select lines in the editor (drag, Shift+click or checkboxes) to set their speaker or round or delete them
- fix: opening a battle to update it no longer flashes the emcees' internal ids (like `emc_…`) in the Emcee field; the field shows a loading indicator until their names load, and the single emcee and judge pickers do the same
- feat: the Event field is now available when updating a battle, so a battle saved under the wrong event can be moved without recreating it; its emcees, winners, verses and judging stay. The event picker is also searchable now. A later part cannot move away from its part 1's event, and a part 1 with linked parts cannot move until they are unlinked
- perf: saving a battle with a new video is quicker, because the console no longer downloads the new thumbnail a second time to make a blurred placeholder that nothing showed; uploading a picture skips that step too
- style: every sortable column header uses the same up/down sort icon; on the sorted column the arrow for the current direction is solid and the other is dimmed, instead of switching to a single chevron
- feat: the Battles list shows each battle's date (its event's date) and can be sorted by it, oldest or newest first, by clicking the Date column header
- feat: the record and win rate in the Emcees list now count only one-on-one battles in FlipTop, the same as the public site
- fix: the Battles and Verses tables no longer turn into a loading spinner after you save a battle (or another admin does); the rows stay on screen while the list refreshes, and the spinner only shows when a page or search loads for the first time
- fix: opening a part 1 battle now lists the videos linked to it as part 2 and later, and the battle list marks each linked part with a "Part 2" label, so you can see the link from both sides
- feat: on the Battles and Verses pages, battle changes saved by another admin show up live without reloading; a battle's row shows who else has it open, and the battle drawer and verse editor say when someone else is editing or has just saved it (the verse editor offers a reload, since saving over their verses would be refused)
- feat: the Users page has a Set password button so an admin can give a user who forgot their password a new one; admins can do this for user accounts, superadmins for any account but their own
- feat: in the battle list, a battle's name now plays its video in a small player inside the console instead of opening a new tab; clicking another battle's name switches the player to that video
- feat: the battle form only shows "Part of" for battles from events held in 2010–2011, when split uploads happened; a battle already linked as a part still shows it so it can be unlinked
- feat: the Promo switch is now available when updating a battle, so a battle saved with the wrong promo setting can be fixed; turning it on removes the battle's winners and judging, turning it off asks for the winners again, and later parts follow their first part
- feat: a battle can be marked as part 2 (or later) of an early battle that was uploaded in several videos; the result then goes on part 1 only
- perf: saving an edit now updates just that row in the list instead of reloading the whole list, and the list stays on the page you were on; the list only reloads when the edit could move the row (a change to the searched name, the sorted column or a filtered field)
- fix: saving or closing a record no longer wipes the list's search, so the list stays filtered by what the search box shows; on Contacts and Feedbacks the page, sort order and status filter stay as they were too
- feat: the battle list has a "No winner yet" switch that shows only non-promo battles still waiting for their winner, so results are quicker to fill in
- feat: in the battle list, a battle's name now opens its YouTube video in a new tab, so you can quickly check who won

## [0.1.2] (2026-12-06)

- fix: the admin console is better protected against harmful scripts and cannot be shown inside other sites' pages, keeping your sign-in safe
- fix: the verse editor no longer brings back an old copy of a battle's verses after they were saved elsewhere, and saving over newer verses is refused with a message to reload instead of silently replacing them
- fix: the battle list, battle details, feedback review and verse editor read lyrics through a new admin-only route, since lyrics are no longer open to direct reads
- misc: removed an unused picture folder for creators
- fix: when the database turns judging down, the console now says why (missing comment, wrong number of votes, a battler or repeated judge, or an unknown judge)
- fix: setting a featured battle now defaults to the current month in Philippine time, wherever your computer is set
- misc: the admin console is only rebuilt when its own files change
- misc: general clean-up behind the scenes, so the admin console, the site and the future app show dates, times and video details the same way

## [0.1.1] (2026-12-05)

- misc: removed a leftover step that tried to refresh the old website after every save

## [0.1.0] (2026-12-02)

- feat: the admin console now saves everything straight to the new Supabase database, with sign-in, picture uploads and user management moved over
