# league-pages Specification

## Purpose

Defines the public list of battle rap leagues and the page of one league: what they show and what they tell search engines.

## Requirements

### Requirement: League page
`/leagues/<slug or id>` SHALL show the league's name, picture, description, links to its website and social pages (only those the archive holds; the website opens in a new tab and the social pages open as `social-links` defines), and how many events, battles, emcees and tournaments the archive holds for it. A battle uploaded in parts SHALL count once, and an emcee SHALL count once however many battles they had. Its content SHALL be in the page as first served. A league that does not exist SHALL show the not-found page, and a former slug SHALL redirect permanently to the current one.

#### Scenario: Opening FlipTop
- **WHEN** a visitor opens `/leagues/fliptop`
- **THEN** the page answers 200 and shows FlipTop's description and its number of events, battles, emcees and tournaments

#### Scenario: Unknown league
- **WHEN** a visitor opens `/leagues/no-such-league`
- **THEN** the response is 404 with the not-found page

#### Scenario: Missing details
- **WHEN** a league has no description, picture or links
- **THEN** the page leaves them out without blank placeholders

### Requirement: League highlights
The league page SHALL list the league's 6 most viewed battles with their views under the heading "Most viewed battles", its 6 latest events with their dates, and all its tournaments, newest first, with their champions. Each SHALL link to its own page, and a section with nothing to show SHALL be left out. While the visitor hides results, champions SHALL read "Hidden".

#### Scenario: Most watched battles
- **WHEN** a league has more than 6 battles
- **THEN** the page lists under "Most viewed battles" the 6 with the most views, most viewed first

#### Scenario: Champion of a tournament
- **WHEN** a completed tournament of the league has a champion and results are not hidden
- **THEN** the tournament's row names the champion and links to the bracket

#### Scenario: Results hidden
- **WHEN** a visitor who hides results opens the league page
- **THEN** each decided champion reads "Hidden"

#### Scenario: League without tournaments
- **WHEN** a league has no tournaments
- **THEN** the page has no tournaments section

### Requirement: League search snippet
A league page's title SHALL be "<league> Battles, Lyrics & Transcripts | Battle Rap PH" and its description SHALL give how many events, battles and emcees the archive holds. The page SHALL be indexable with `/leagues/<slug>` as its canonical address, and SHALL carry breadcrumbs and describe the league as an organisation with its address on this site, description, picture, founders and official links when known.

#### Scenario: FlipTop in search
- **WHEN** a search engine reads `/leagues/fliptop`
- **THEN** the title is "FlipTop Battles, Lyrics & Transcripts | Battle Rap PH", the page is not marked `noindex`, and it finds breadcrumbs and an organisation named FlipTop

### Requirement: Leagues list
`/leagues` SHALL list every league in the archive, the one with the most events first and leagues with equally many by name. Each entry SHALL show the league's name, its logo uncropped, its description shortened to a few lines, the years of its first and last event, and how many events, battles and emcees the archive holds for it, counted as on the league's page, and SHALL open that page. A detail the archive does not hold SHALL be left out, and a league without a logo SHALL show a neutral placeholder. The page SHALL show how many leagues there are, and its content SHALL be in the page as first served. When the list cannot be read on the server, the answer SHALL be HTTP 500 with the error page and SHALL NOT be cached.

#### Scenario: Opening the list
- **WHEN** a visitor opens `/leagues` and the archive holds FlipTop and Motus
- **THEN** the page answers 200 and lists FlipTop first, then Motus, each with its number of events, battles and emcees

#### Scenario: Opening a league
- **WHEN** a visitor clicks FlipTop's entry
- **THEN** `/leagues/fliptop` opens

#### Scenario: League with few details
- **WHEN** a league has no description
- **THEN** its entry shows its name, logo and counts without a blank gap or filler text

#### Scenario: League without events
- **WHEN** a league has no events
- **THEN** its entry shows 0 events and no years

#### Scenario: Database unreachable
- **WHEN** no copy is cached, the database cannot be reached and a crawler opens `/leagues`
- **THEN** the answer is 500 with the error page, not an empty list

### Requirement: Leagues list in search
`/leagues` SHALL be indexable with `/leagues` as its canonical address. Its description SHALL give the number of leagues and name the first ones listed. Its structured data SHALL carry the breadcrumbs Home and Leagues, and list every league in page order as an organisation with its name and page address.

#### Scenario: Leagues list in search
- **WHEN** a search engine reads `/leagues` listing FlipTop and Motus
- **THEN** the page is not marked `noindex`, its description names both, and its structured data lists two organisations

### Requirement: League breadcrumbs
A league page's breadcrumbs, on the page and in its structured data, SHALL run Home, Leagues, the league, with Leagues linking to `/leagues`.

#### Scenario: Back to the list
- **WHEN** a visitor on `/leagues/fliptop` clicks Leagues in the breadcrumbs
- **THEN** `/leagues` opens

### Requirement: League counts open filtered lists
Each count on a league page SHALL link to its list filtered by that league: events to `/events`, battles to `/battles`, emcees to `/emcees` and tournaments to `/tournaments`, and that list's total SHALL equal the count. The links SHALL look clickable without hovering and be in the page as first served. A count that is 0 or could not be read SHALL be plain text.

#### Scenario: Opening a league's battles
- **WHEN** a visitor on FlipTop's page clicks its number of battles
- **THEN** `/battles` opens with FlipTop chosen in the league filter and lists that many battles

#### Scenario: Opening a league's emcees
- **WHEN** a visitor on FlipTop's page clicks its number of emcees
- **THEN** `/emcees` opens with FlipTop chosen in the league filter and lists that many emcees

#### Scenario: League without tournaments
- **WHEN** a league has no tournaments
- **THEN** its tournaments count reads 0 and is not a link

### Requirement: League founders
The league page SHALL show the league's founders in the order set in the admin, each with their alias, picture, real name and social links. The alias of a founder linked to an emcee SHALL link to the emcee's page, and their picture SHALL be the emcee's when there is one. The founders SHALL be in the page as first served.

#### Scenario: Founder who is an emcee
- **WHEN** a visitor opens the page of a league whose founder is linked to an emcee
- **THEN** under the heading "Founder" the page shows the founder with the emcee's picture, and their name opens the emcee's page

#### Scenario: Founder who is not an emcee
- **WHEN** a league's founder is not linked to an emcee
- **THEN** the page shows their name as plain text

#### Scenario: Several founders
- **WHEN** a league has two founders
- **THEN** the heading reads "Founders" and both are shown

#### Scenario: Founder with few details
- **WHEN** a founder has no picture, real name or social links, and no linked emcee who has them
- **THEN** a neutral placeholder stands in for the picture and the other details are left out

#### Scenario: League without founders
- **WHEN** a league has no founders
- **THEN** the page has no founder heading

### Requirement: Founders in structured data
The organisation a league page describes SHALL name each founder as a person with, when known, their picture, their social links and the address of their emcee page. These SHALL be the same details the page shows.

#### Scenario: Founder in search
- **WHEN** a search engine reads the page of a league whose founder is linked to an emcee
- **THEN** the organisation's founder carries the address of that emcee's page

#### Scenario: Linked founder's details in search
- **WHEN** a linked founder has no details of their own and the emcee has a real name and social links
- **THEN** the organisation's founder carries the emcee's real name and social links

### Requirement: Suggesting a league correction
The league page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("League name", "Picture", "Description", "Website", "Facebook", "Instagram", "X", "Founders", "Events", "Battles", "Emcees", "Tournaments" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending league feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "League · Facts" and link to the league.

#### Scenario: Reporting a missing founder
- **WHEN** a signed-in fan opens "Suggest a correction" on a league page, picks "Founders", writes "Anygma founded it" and sends it
- **THEN** a pending league feedback item with field `facts` and content "Founders: Anygma founded it" is stored, and the form says it was sent for review with a link to the Feedbacks page

#### Scenario: Seeing what is listed
- **WHEN** the fan picks "Website" on a league without one
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out
- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings
- **WHEN** the fan opens "Your feedback" after sending a league correction
- **THEN** the item reads "League · Facts" with the league's name, linking to the league page

### Requirement: League header layout
The league page header SHALL show the league's logo and name together, followed by its description, official links and "Suggest a correction". From 768px wide, the founders SHALL stand beside them instead of in a row of their own; on narrower screens they SHALL follow them. The counts SHALL come after both. No width from 320px up SHALL scroll sideways.

#### Scenario: Wide screen
- **WHEN** a visitor opens the page of a league with a founder on a screen 1280px wide
- **THEN** the founder's portrait, name and links stand to the right of the league's name and description, above the counts

#### Scenario: Phone
- **WHEN** a visitor opens the same page on a screen 375px wide
- **THEN** the founder follows the league's description and links, and the page does not scroll sideways

#### Scenario: League without founders
- **WHEN** a league has no founders
- **THEN** its name and description use the full width of the header, with no empty founder column

### Requirement: Linked founder's details from the emcee
A first name, last name, Facebook, Instagram or X link that is empty on a linked founder SHALL be the emcee's, each on its own, and the emcee's YouTube and Spotify links SHALL be shown with the founder's links. A detail filled in on the founder SHALL be shown as it is.

#### Scenario: Linked founder without details of their own
- **WHEN** a founder has only an alias and is linked to an emcee with a real name, Facebook, Instagram and YouTube
- **THEN** the page shows the emcee's real name and those three links with the founder

#### Scenario: Linked founder with some details
- **WHEN** a linked founder has their own Facebook link but no Instagram link, and the emcee has both
- **THEN** the page shows the founder's Facebook link and the emcee's Instagram link
