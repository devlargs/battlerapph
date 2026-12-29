# emcee-profiles Specification

## Purpose
Defines the public emcee directory and each emcee's profile with their record and battle history.

## Requirements

### Requirement: Emcee directory
`/emcees` SHALL list emcees 24 per page, read `q`, `page`, `league` (a league id, default none) and `sort` (`views_desc` "Most viewed" by default, `alias_asc` "A → Z", or `alias_desc` "Z → A"; anything else means `views_desc`) from the URL, and filter by the filter box after 300 ms. "Most viewed" SHALL order emcees by the total YouTube views of all their battles, highest first, with ties and emcees without battles ordered by alias A → Z. With a filter query, match rank SHALL come before the chosen sort. The sort choices SHALL be links, with "Most viewed" first.

#### Scenario: Default order
- **WHEN** a visitor opens `/emcees`
- **THEN** the emcee with the most total views is listed first and "Most viewed" is marked as the current sort

#### Scenario: Alphabetical order
- **WHEN** a visitor picks "A → Z"
- **THEN** emcees are listed by alias in alphabetical order and the URL carries `sort=alias_asc`

#### Scenario: Reverse order
- **WHEN** a visitor picks "Z → A"
- **THEN** emcees are listed by alias in reverse alphabetical order

#### Scenario: Most viewed
- **WHEN** a visitor on another sort picks "Most viewed" and emcee A's battles total 30,000,000 views while emcee B's total 5,000,000
- **THEN** emcee A is listed before emcee B and the URL is `/emcees`

#### Scenario: Battle uploaded in parts
- **WHEN** an emcee's only battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the emcee is ranked by 25,819,227 views

#### Scenario: No battles
- **WHEN** two emcees have no battles
- **THEN** they are listed after every emcee with views, in alias order

### Requirement: Emcee matching
Emcee search SHALL rank aliases starting with the query first, then aliases or other aliases containing it, then full names containing it or aliases spelled closely, then descriptions containing it.

#### Scenario: Alias prefix wins
- **WHEN** a visitor searches "abr"
- **THEN** an emcee whose alias starts with "Abr" is listed before one whose description mentions "abr"

### Requirement: Directory cards
Each emcee card SHALL show picture, alias with the query highlighted, the emcee's total YouTube views across all their battles (a battle uploaded in parts counted once with all its parts' views, the same total as the profile), their FlipTop 1v1 record in words, labelled as such ("12 wins, 5 losses", or "No FlipTop 1v1 results" when they have none), their number of battles, their hometown when recorded, and links to each of Facebook, Instagram, Twitter, YouTube and Spotify that the archive holds for them, the same ones in the same order as on the profile. The links SHALL fit the card on screens from 320px wide, wrapping to a second row on phones when needed and staying on one row on wider screens. The record and number of battles SHALL match the profile. The social links SHALL open as `social-links` defines and SHALL ask search engines not to follow them. A card SHALL NOT show the emcee's description. With no results the list SHALL say "No emcees match" the query.

#### Scenario: No match
- **WHEN** the filter matches no emcee
- **THEN** the empty message is shown

#### Scenario: Total views on the card
- **WHEN** an emcee's battles total 25,819,227 views
- **THEN** their card shows "25.8M views", whichever sort is chosen

#### Scenario: Emcee without battles
- **WHEN** an emcee has no battles
- **THEN** their card shows "0 views"

#### Scenario: No description on the card
- **WHEN** an emcee has a short description
- **THEN** their card does not show it, and their profile still shows their bio

#### Scenario: Record on the card
- **WHEN** an emcee has 12 wins and 5 losses in FlipTop one-on-one battles and 20 battles in all
- **THEN** the server's HTML for their card reads "12 wins, 5 losses", "FlipTop 1v1" and "20 battles"

#### Scenario: Only team battles
- **WHEN** an emcee's only decided battles are team battles
- **THEN** their card reads "No FlipTop 1v1 results"

#### Scenario: Hometown
- **WHEN** an emcee has no hometown recorded
- **THEN** their card shows no hometown line

#### Scenario: Every held social link on the card
- **WHEN** the archive holds all five social links of an emcee
- **THEN** their card shows all five, and an emcee with only an Instagram link shows only that one

### Requirement: Emcee profile
`/emcees/<id or slug>` SHALL show the emcee's picture, alias, full name, hometown, bio, social links, accolades, record (W–L), win rate, number of battles, total and average views, and the leagues they battled in with counts, each linking to its league page. The social links SHALL include each of Facebook, Instagram, Twitter, YouTube and Spotify that the archive holds for the emcee, each opening as `social-links` defines; a network the archive does not hold SHALL be left out. An unknown emcee SHALL show a not-found page.

#### Scenario: Profile stats
- **WHEN** a visitor opens an emcee with 3 wins and 1 loss
- **THEN** the profile shows a 3–1 record and a 75% win rate

#### Scenario: Every held social link shown
- **WHEN** a visitor opens an emcee with a Facebook page and a Spotify artist page recorded
- **THEN** the profile shows a Facebook link and a Spotify link

#### Scenario: Missing networks left out
- **WHEN** an emcee has only a YouTube channel recorded
- **THEN** the profile shows only the YouTube link

### Requirement: Battle history
The profile SHALL list all the emcee's battles, including promo battles, filterable by league ("All leagues" default) and sortable by "Most recent" event date (default) or "Most viewed", showing how many of the total are listed. Each listed battle SHALL show the emcee's outcome: a win marker (success colour with the label "W") when the emcee is among the battle's recorded winners, a loss marker (destructive colour with the label "L") when the battle has recorded winners and the emcee is not one of them, a draw marker (white block with the label "D") when the battle is a promo battle with no winner recorded, and no marker when a battle that is not a promo has no winner recorded.

#### Scenario: League filter
- **WHEN** a visitor picks one league in the battle history
- **THEN** only battles from that league are listed with an "x of y" count

#### Scenario: Won battle
- **WHEN** the emcee is a recorded winner of a listed battle
- **THEN** that row shows the win marker in the success colour with the label "W"

#### Scenario: Lost battle
- **WHEN** a listed battle has a recorded winner who is not the emcee
- **THEN** that row shows the loss marker in the destructive colour with the label "L"

#### Scenario: Promo battle
- **WHEN** a listed battle is a promo battle with no recorded winner
- **THEN** that row shows the draw marker, a white block with the label "D", instead of the video thumbnail

#### Scenario: No winner yet
- **WHEN** a listed battle that is not a promo has no recorded winner
- **THEN** that row shows no outcome marker

### Requirement: Battle history opponents
Each row in the emcee's battle history SHALL name the emcee's opponents as "vs" followed by their aliases, joined with " & " for two and with commas and a final " & " for more. In a one-on-one battle the opponent is the other emcee. In a 1v1v1 (three-way) battle and in a Royal Rumble the opponents are every other emcee. In a team battle with a recorded result, the opponents are the emcees on the other side of the result: everyone who did not win when the emcee won, and the winners when the emcee lost. A team battle with no recorded result SHALL show the battle's name with no "vs", because its sides are not known. When a battle that is not a promo has no recorded result, the row's picture SHALL be the battle's YouTube thumbnail, or an empty placeholder when the battle has no YouTube video. The row's details SHALL link to the profile of every opponent it names, in the battle's emcee order.

#### Scenario: Won dos por dos
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** Sinio's row reads "vs Pricetagg & Kris Delano" (in the battle's emcee order)

#### Scenario: Lost dos por dos
- **WHEN** Sinio and a partner lose a 2v2 to M Zhayt and Shernan
- **THEN** Sinio's row reads "vs M Zhayt & Shernan" and does not name his partner

#### Scenario: Team battle without a result
- **WHEN** a listed 2v2 has no recorded winner
- **THEN** the row shows the battle's name and no "vs"

#### Scenario: Row picture is the video thumbnail
- **WHEN** a listed battle that is not a promo has no recorded result and has a YouTube video
- **THEN** the row's picture is that video's thumbnail, not an emcee's photo

#### Scenario: Battle without a video
- **WHEN** a listed battle that is not a promo has no recorded result and no YouTube video
- **THEN** the row shows an empty placeholder where the thumbnail would be

#### Scenario: One-on-one
- **WHEN** a listed battle has exactly two emcees
- **THEN** the row reads "vs" and the other emcee, and its details link to that emcee's profile whether or not the battle has a result

#### Scenario: Three-way battle
- **WHEN** an emcee is listed in a 1v1v1 battle against Emcee B and Emcee C
- **THEN** the row reads "vs Emcee B & Emcee C" whether or not the battle has a result

#### Scenario: Royal Rumble links
- **WHEN** an emcee is listed in a Royal Rumble against Lhipkram, M Zhayt, Pistolero and Romano
- **THEN** the row's details link to each of those four profiles

#### Scenario: Dos por dos links
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** the row's details link to Pricetagg's and Kris Delano's profiles and not to the partner's

### Requirement: Battles uploaded in parts
The battle history SHALL list a battle uploaded in parts once, as its main battle, with views totalled across its parts. The profile's number of battles and total and average views SHALL count it once with those totalled views.

#### Scenario: Two-part battle
- **WHEN** the emcee's battle was uploaded as part 1 (17,888,929 views) and part 2 (7,930,298 views)
- **THEN** the history lists it once with 25,819,227 views and the profile counts it as one battle

### Requirement: Records by format
The emcee profile SHALL show a "Records by format" section listing an "Overall" record across every battle format, followed by one record per battle format in which the emcee has at least one counted battle, in the order 1v1, 1v1v1, 2v2, 3v3, 5v5, Royal Rumble. Each record SHALL show wins, losses and win rate (wins divided by counted battles, rounded to a whole percent). A counted battle is one of the emcee's battles that is not a promo battle and has a recorded winner; a battle uploaded in parts counts once. The emcee wins a counted battle when they are among its recorded winners and loses it otherwise, including a 1v1v1 or Royal Rumble won by someone else. When the emcee has no counted battles the section SHALL say no results are recorded yet.

#### Scenario: Formats listed
- **WHEN** an emcee has 3 decided 1v1 battles (2 won) and 2 decided 2v2 battles (1 won)
- **THEN** the section shows Overall 3–2 at 60%, 1v1 2–1 at 67% and 2v2 1–1 at 50%, and no row for 3v3, 5v5 or Royal Rumble

#### Scenario: Royal Rumble loss
- **WHEN** the emcee is in a Royal Rumble whose recorded winner is another emcee
- **THEN** the Royal Rumble record counts it as a loss

#### Scenario: Excluded battles
- **WHEN** a battle is a promo battle or has no recorded winner
- **THEN** it is not counted in any record

### Requirement: Records by format league filter
The "Records by format" section SHALL have a league filter with "All leagues" selected by default, followed by every league the emcee battled in. Picking a league SHALL limit every record in the section, including Overall, to battles from that league, and hide formats with no counted battles in it. The filter SHALL not change the battle history's own league filter or the career strip.

#### Scenario: Filter by league
- **WHEN** a visitor picks "FlipTop" in the section's league filter
- **THEN** Overall and each format row count only FlipTop battles, and the battle history list is unchanged

### Requirement: Battle history format filter
The battle history SHALL have a "Format" filter with "All formats" selected by default, followed only by the formats of the emcee's listed battles, in the order 1v1, 1v1v1, 2v2, 3v3, 5v5, Royal Rumble. Picking a format SHALL list only battles of that format, combined with the league filter, and the "x of y" count SHALL reflect both filters. The filter SHALL be hidden when the emcee's battles are all one format.

#### Scenario: Only formats the emcee battled in
- **WHEN** an emcee has battled only in 1v1 and 2v2
- **THEN** the format filter offers "All formats", "1v1" and "2v2", and no 3v3, 5v5 or Royal Rumble

#### Scenario: Filter by format
- **WHEN** a visitor picks "2v2" in the battle history's format filter
- **THEN** only the emcee's 2v2 battles are listed with an "x of y" count

#### Scenario: Combined with league
- **WHEN** a visitor picks "FlipTop" as the league and "1v1" as the format
- **THEN** only the emcee's 1v1 FlipTop battles are listed

#### Scenario: No match
- **WHEN** the chosen league and format leave no battles
- **THEN** the history shows an empty state with a button that resets both filters

#### Scenario: Single format
- **WHEN** every battle of the emcee is a 1v1
- **THEN** the format filter is not shown

### Requirement: Suggesting an edit

The emcee profile SHALL offer "Suggest a correction" in its header, a form to pick one detail (avatar, alias, first name, last name, short description, bio or a social link), see its current value and give a new one. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item for that detail.

#### Scenario: Suggesting a bio

- **WHEN** a signed-in fan picks Bio, writes a new bio and sends it
- **THEN** a pending emcee feedback item for the bio is stored and the form says it was sent for review, with a link to the Feedbacks page

### Requirement: Signed-out emcee suggestions

Signed-out visitors SHALL be able to open the form and write a suggestion; the send button SHALL open sign-in and keep the draft.

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a suggestion and presses the send button
- **THEN** sign-in opens and the suggestion is still there afterwards

### Requirement: Emcee suggestion checks

A suggestion SHALL be refused before sending when it is empty, unchanged from the current value, longer than the detail allows (100 characters for alias and names, 1000 for the short description, 10000 for the bio, 500 for links), or, for a social link, not a web address starting with `http://` or `https://`. Hometown SHALL NOT be offered.

#### Scenario: Not a link

- **WHEN** a fan suggests `instagram dot com slash emcee` for Instagram
- **THEN** the form asks for a web address and nothing is sent

#### Scenario: Unchanged

- **WHEN** the suggestion equals the current value
- **THEN** the send button stays disabled

### Requirement: Emcees by letter
`/emcees?letter=<a to z>` SHALL list only the emcees whose alias starts with that letter, ignoring case, in alias order, 24 per page. `/emcees?letter=other` SHALL list those whose alias starts with anything else. A letter page SHALL stay in alias order even though the whole list opens on "Most viewed". `letter` SHALL reset the query, the league and the sort, so each letter has one address; any other value SHALL be ignored.

#### Scenario: Letter page
- **WHEN** a visitor opens `/emcees?letter=t` and 17 aliases start with T
- **THEN** those 17 emcees are listed and T is marked as current

#### Scenario: Digits and symbols
- **WHEN** a visitor picks "#"
- **THEN** the address is `/emcees?letter=other` and "$tep G" and "3rdy" are listed

#### Scenario: Letter page order
- **WHEN** a visitor opens `/emcees?letter=a` and a later alias has more views than an earlier one
- **THEN** the earlier alias is still listed first

### Requirement: Letter links
The emcee directory SHALL link to every letter that has emcees and to the whole list, mark the current one, and hide these links while a filter query is active. Typing in the filter box or picking a sort on a letter page SHALL return to the whole list.

#### Scenario: Letter without emcees
- **WHEN** no alias starts with Q
- **THEN** no link to Q is shown

#### Scenario: Searching from a letter page
- **WHEN** a visitor on `/emcees?letter=a` types "loonie" in the filter box
- **THEN** the address becomes `/emcees?q=loonie` and every emcee is searched

#### Scenario: Three clicks
- **WHEN** a visitor starts at `/emcees`
- **THEN** every emcee's profile is at most 3 clicks away through links in the page

### Requirement: Profile description from the archive
When an emcee has no bio, the profile SHALL show in its place a description built from their battles: the number of battles, the leagues, the first and last year, their FlipTop 1v1 wins and losses when they have any, and their latest battle with its opponents, event and date. Facts the archive does not hold SHALL be left out. An emcee with no battles SHALL be described as having none recorded yet. A bio, when there is one, SHALL be shown unchanged.

#### Scenario: Emcee without a bio
- **WHEN** a visitor opens the profile of an emcee with no bio, 5 FlipTop battles from 2012 to 2019, and 3 wins and 1 loss in FlipTop 1v1s
- **THEN** the profile says they have 5 recorded battles in FlipTop from 2012 to 2019, with 3 wins and 1 loss in FlipTop 1v1s, and names their latest battle

#### Scenario: No decided one-on-ones
- **WHEN** the emcee has no FlipTop 1v1 result
- **THEN** the description leaves wins and losses out

#### Scenario: Emcee without battles
- **WHEN** the emcee has no bio and no battles
- **THEN** the description says no battles are recorded yet

### Requirement: Suggesting an avatar

"Suggest a correction" in the emcee profile's header SHALL offer the avatar as a detail. A person SHALL be able to add the picture by browsing for a file, by pasting a copied picture (with the keyboard or a button) or by pasting a picture link, and SHALL see it next to the current picture before sending. Adding a picture one way SHALL replace one added another way, and the added picture SHALL be removable.

#### Scenario: Browsing for a picture

- **WHEN** a signed-in fan picks Avatar, browses for a photo and sends it
- **THEN** a pending emcee feedback item for the avatar is stored with that picture

#### Scenario: Pasting a copied picture

- **WHEN** a fan copies a picture and presses Ctrl+V or ⌘V while Avatar is open
- **THEN** that picture is shown as the suggestion

#### Scenario: Pasting a link

- **WHEN** a fan pastes a `https://` link to a picture
- **THEN** the picture is shown as the suggestion and the link can be sent

### Requirement: Avatar suggestion checks

An avatar suggestion SHALL be refused before sending when no picture was added, when the file is not a picture the browser can open, when it is still larger than 2 MiB after shrinking, or when a link does not start with `https://`, is longer than 2000 characters, does not open a picture, or is the current picture. Each refusal other than a missing or unchanged picture SHALL say what to do instead.

#### Scenario: Link to a page

- **WHEN** a fan pastes a link that does not open a picture
- **THEN** the form says so, suggests pasting or browsing for the picture itself, and sends nothing

#### Scenario: Nothing on the clipboard

- **WHEN** a fan presses the paste button with no picture copied
- **THEN** the form says there is no picture to paste

### Requirement: Accolade badges
The emcee profile SHALL show each of the emcee's accolades as its own badge under their name, in the order stored, wrapping onto more lines when they do not fit. An emcee with no accolades SHALL show no badges and no empty space for them.

#### Scenario: Several accolades
- **WHEN** a visitor opens an emcee with "🏆 Isabuhay 2014 Champion" and "🏆 Isabuhay 2015 Champion"
- **THEN** both are shown as separate badges under the emcee's name

#### Scenario: Phone
- **WHEN** a visitor opens an emcee with more badges than fit across a phone screen
- **THEN** the badges wrap and the page does not scroll sideways

#### Scenario: No accolades
- **WHEN** a visitor opens an emcee with no accolades
- **THEN** no badge is shown

### Requirement: Accolade badges link to their tournament
On the emcee profile, an accolade badge earned in a tournament of the archive SHALL link to that tournament's page and SHALL be recognisable as a link by pointer, touch and keyboard. An accolade that belongs to no tournament SHALL stay plain text.

#### Scenario: Tournament accolade
- **WHEN** a visitor presses "🥈 Dos Por Dos Squared Finalist" on Caspher's profile
- **THEN** the page of the tournament "Dos Por Dos Squared" opens

#### Scenario: Accolade typed by hand
- **WHEN** an emcee has the accolade "Hall of Fame", which no tournament gives
- **THEN** its badge is shown as plain text without a link

#### Scenario: Renamed tournament
- **WHEN** a tournament is renamed
- **THEN** the renamed accolade still links to that tournament

### Requirement: Emcee league filter
`/emcees` SHALL offer a dropdown of every league. Picking one SHALL list only emcees with at least one battle from that league's events, keep the query and the sort, and return to page 1 of the whole list. A battle uploaded in parts SHALL count by its main battle, as on the league page. Sort and page links SHALL keep the league. When nothing matches, the page SHALL say so and offer "Clear filter", which removes the query and the league.

#### Scenario: Picking a league
- **WHEN** a visitor picks Motus in the league dropdown
- **THEN** only emcees who battled at a Motus event are listed and the address carries that league

#### Scenario: Picking a league on a letter page
- **WHEN** a visitor on `/emcees?letter=a` picks a league
- **THEN** every emcee of that league is listed and the letter is gone from the address

#### Scenario: Searching within a league
- **WHEN** a visitor filtered to FlipTop types "loonie"
- **THEN** only FlipTop emcees matching "loonie" are listed

### Requirement: Suggesting a battle history correction
The emcee profile's battle history SHALL offer "Suggest a correction", a form to pick what is wrong ("A missing battle", any battle of the emcee's history, or "Something else"), see what is listed now for it and describe the fix in up to 1000 characters. Battles SHALL be offered newest first and SHALL include every battle of the history whatever its league and format filters; each SHALL be named by its opponents (or the battle's name when its sides are not known), event and date. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending emcee feedback item that starts with the picked choice. A signed-out visitor SHALL be able to write the correction; the send button SHALL open sign-in and keep the draft. The control SHALL be offered when the history is empty, and SHALL NOT be offered while the history is loading or could not be loaded.

#### Scenario: Wrong result
- **WHEN** a signed-in fan picks "vs Sinio · Ahon 4 · Nov 09, 2013", writes that the emcee won and sends it
- **THEN** a pending emcee feedback item starting with that battle is stored and the form says it was sent for review, with a link to the Feedbacks page

#### Scenario: Missing battle
- **WHEN** a fan opens the form on an emcee with 12 listed battles
- **THEN** "A missing battle" is picked and the form says 12 battles are listed

#### Scenario: Filtered history
- **WHEN** the battle history is filtered to one league and the fan opens the form
- **THEN** battles from every league can still be picked

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the correction is still there afterwards

#### Scenario: Empty history
- **WHEN** the emcee has no battles logged
- **THEN** the form offers "A missing battle" and "Something else"

### Requirement: Emcee battle outcomes hidden
While Hide results is on and the visitor has not revealed them, every row of the emcee's battle history SHALL show the battle's YouTube thumbnail, or an empty placeholder when it has no video, in place of the win, loss or draw marker. The markers SHALL stay in the page as first served, but SHALL NOT be visible while the page loads for a visitor with Hide results on. The FlipTop 1v1 career record SHALL stay visible.

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens an emcee with won, lost and promo battles
- **THEN** no row shows "W", "L" or "D"

#### Scenario: Setting off
- **WHEN** a visitor with Hide results off opens an emcee
- **THEN** the outcome markers and "Records by format" are shown with no notice

### Requirement: Records by format hidden
While an emcee's results are hidden, the "Records by format" section SHALL be replaced by a notice that results are hidden with a "Reveal results" button. Revealing SHALL show the section and the outcome markers for that emcee until the visitor leaves the page. When no battle has an outcome to hide, no notice SHALL be shown.

#### Scenario: Results revealed
- **WHEN** a visitor with Hide results on presses "Reveal results" on an emcee's profile
- **THEN** the outcome markers and "Records by format" are shown

#### Scenario: Another emcee
- **WHEN** the visitor reveals one emcee's results and then opens another emcee
- **THEN** the other emcee's results are hidden

### Requirement: Battle history correction keeps hidden results hidden
While an emcee's results are hidden, the battle history correction form SHALL list each battle with "Result hidden" instead of its result.

#### Scenario: Decided battle picked
- **WHEN** results are hidden and the visitor picks a decided battle in the form
- **THEN** the form lists it with "Result hidden", not "Won" or "Lost"
