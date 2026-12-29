# tournament-pages Specification

## Purpose

Lets visitors of the public website browse the league tournaments in the archive and follow each one's bracket from the opening round to the champion.

## Requirements

### Requirement: Tournament list
`/tournaments` SHALL list every tournament, newest first by start date with undated tournaments first, each showing its picture, name, league, format, bracket size, year commenced (when set), dates, whether it is ongoing or complete, and its champion ("—" until decided), linking to its tournament page. Tournaments SHALL be laid out as a grid of wide cards, one across on phones and more on wider screens, and each card SHALL show the whole picture without cropping it.

#### Scenario: Opening the list
- **WHEN** a visitor opens `/tournaments`
- **THEN** every tournament is listed with its league, format, bracket size, dates and champion

#### Scenario: Year commenced in the list
- **WHEN** "Isabuhay 2026" commenced in 2026
- **THEN** its row shows "Commenced 2026"

#### Scenario: Opening a tournament
- **WHEN** a visitor clicks "Isabuhay 2026" in the list
- **THEN** the page `/tournaments/isabuhay-2026` opens

#### Scenario: Whole picture shown
- **WHEN** a tournament's picture is a wide banner
- **THEN** its card shows the entire banner, with no part of it cut off

### Requirement: Tournament dates
A tournament's dates SHALL run from the earliest to the latest event date of its bound battles. A tournament with no bound battle on a dated event SHALL show "Dates TBA".

#### Scenario: Battles over several events
- **WHEN** a tournament's bound battles were held on 5 Apr 2026 and 14 Nov 2026
- **THEN** its dates show April 2026 to November 2026

#### Scenario: No battles yet
- **WHEN** a tournament has no bound battles
- **THEN** its dates show "Dates TBA"

### Requirement: Tournament filters
The list SHALL read `league` and `year` from the URL (a league's slug and four digits, empty for all) and offer a league dropdown of leagues that have tournaments and a year dropdown of years that tournaments ran in. A year SHALL match a tournament whose dates include any day of that year; an undated tournament SHALL match no year. Filters at their default SHALL be left out of the address. When nothing matches, the page SHALL say so and offer to clear the filters.

#### Scenario: Filtering by league
- **WHEN** a visitor picks FlipTop in the league dropdown
- **THEN** only FlipTop's tournaments are listed and the address is `/tournaments?league=fliptop`

#### Scenario: Filtering by year
- **WHEN** a visitor picks 2026 in the year dropdown
- **THEN** only tournaments whose dates fall in 2026 are listed and the address is `/tournaments?year=2026`

#### Scenario: Nothing matches
- **WHEN** a visitor filters to a league and year with no tournament
- **THEN** the page says no tournaments match and offers a Clear filters button

### Requirement: Tournament page
`/tournaments/<slug or id>` SHALL show the tournament's name, picture, league, format, bracket size, year commenced ("—" when not set), dates and champion, and its bracket drawn two-sided like the admin bracket: the first half of each round on the left flowing right, the second half on the right flowing left, the Finals in the centre, with round names and connector lines. On screens narrower than 1024 CSS pixels the bracket SHALL instead be stacked at full size: the left half, then the Finals with the champion, then the right half, each half flowing left to right. An unknown slug or id SHALL show the not-found page.

#### Scenario: Opening Isabuhay
- **WHEN** a visitor opens `/tournaments/isabuhay-2026`
- **THEN** the page shows Isabuhay 2026's details, including the year it commenced, and its two-sided bracket

#### Scenario: Unknown tournament
- **WHEN** a visitor opens `/tournaments/does-not-exist`
- **THEN** the not-found page is shown

#### Scenario: Narrow screen
- **WHEN** a visitor opens a 16-entrant bracket on a phone
- **THEN** the left half, the Finals with the champion, and the right half are stacked, every name is readable without zooming, and nothing scrolls sideways

#### Scenario: 32 entrants on a phone
- **WHEN** a visitor opens a 32-entrant bracket on a phone too narrow for four rounds
- **THEN** each half scrolls sideways inside itself and the page does not

### Requirement: Bracket matches on the website
Each match SHALL show its top and bottom sides, each emcee with their picture where there is room for it and linking to their profile, or "?" for a side not known yet. The winning side SHALL be marked and the losing side dimmed. A match with a bound battle SHALL link to that battle's page, shown as "View battle", and the link's accessible text SHALL also carry the battle's name, without an ending that only repeats that it was a tournament battle (" - Isabuhay Tournament").

#### Scenario: Decided match
- **WHEN** Shehyee beat Bagsik in a match bound to the battle "Shehyee vs Bagsik"
- **THEN** Shehyee is marked as the winner, Bagsik is dimmed, and the match has a "View battle" link to that battle whose accessible text names "Shehyee vs Bagsik"

#### Scenario: Battle name with a tournament ending
- **WHEN** a match is bound to the battle "Aklas vs J-Lem - Isabuhay Tournament"
- **THEN** its link's accessible text names "Aklas vs J-Lem", without the ending

#### Scenario: Undecided side
- **WHEN** a quarterfinal's feeding matches have no winners yet
- **THEN** both of its sides show "?"

### Requirement: Tournament results hidden
While Hide results is on and the visitor has not revealed them, a tournament page SHALL show only the opening round's sides, show every later side as "?", mark no winner, and show the champion as "Hidden", with a button to reveal the results. The tournament list SHALL show each champion as "Hidden".

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens a tournament with a champion
- **THEN** only opening-round sides are named, no winner is marked, and the champion shows "Hidden"

#### Scenario: Revealing
- **WHEN** that visitor clicks the reveal button
- **THEN** the bracket shows every side, winner and the champion

### Requirement: Tournament page metadata
The tournament list and each tournament page SHALL have their own title and description, and each tournament page SHALL use its slug address as canonical.

#### Scenario: Tournament page title
- **WHEN** a search engine reads `/tournaments/isabuhay-2026`
- **THEN** the page title names Isabuhay 2026

### Requirement: Bracket fits on first view
On screens at least 1024 CSS pixels wide, a tournament page's bracket SHALL first be shown at the largest scale, no larger than its natural size, at which its full width fits the page and its height fits the canvas, though its height alone SHALL NOT shrink it below 75%, and SHALL fit again when the page width changes while the visitor has not zoomed.

#### Scenario: Wide bracket on a laptop
- **WHEN** a visitor opens a 16-entrant bracket wider than the page
- **THEN** the whole bracket, both halves and the Finals, is visible without scrolling sideways

#### Scenario: Small bracket on a wide screen
- **WHEN** a visitor opens a 4-entrant bracket narrower than the page
- **THEN** the bracket is shown at its natural size, not enlarged

#### Scenario: Tall 2v2 bracket
- **WHEN** a visitor opens a 16-team 2v2 bracket a little taller than the canvas on a laptop
- **THEN** it is shrunk enough for its bottom matches to be visible, and its links still work

### Requirement: Bracket zoom
On screens at least 1024 CSS pixels wide the bracket SHALL be shown inside a canvas: a framed area as wide as the page section, whose height is that of the fitted bracket (capped at most of the screen height), and whose size SHALL NOT change while the visitor zooms. The canvas SHALL offer zoom in, zoom out and fit-to-screen buttons inside it, and SHALL zoom around the pointer with the mouse wheel (with or without ctrl/cmd), trackpad pinch and two-finger touch pinch. A vertical wheel scroll over the canvas SHALL zoom the bracket and SHALL NOT scroll the page. Zooming SHALL scale only the bracket inside the canvas, never the canvas or the rest of the page. Zoom SHALL stay between half the fit scale and twice the natural size. While the bracket is larger than the canvas, the visitor SHALL be able to pan it inside the canvas by dragging in any direction or by scrolling sideways (horizontal scroll or shift + wheel), and dragging SHALL NOT open the bracket's links. While it is smaller, it SHALL stay centred in the canvas. On narrower screens there SHALL be no canvas and no zoom controls, and scrolling over the bracket SHALL scroll the page.

#### Scenario: Zooming in
- **WHEN** a visitor viewing the fitted bracket clicks zoom in
- **THEN** the bracket grows inside the canvas, the canvas keeps its size, and the rest can be reached by dragging inside the canvas

#### Scenario: Zooming in from a small bracket
- **WHEN** a visitor clicks zoom in while the fitted bracket is too small for its links to be tapped
- **THEN** the bracket goes straight to its natural size

#### Scenario: Zooming out
- **WHEN** a visitor zooms out below the fit scale
- **THEN** the bracket shrinks and stays centred while the canvas keeps its size

#### Scenario: Back to fit
- **WHEN** a zoomed-in visitor clicks the fit button
- **THEN** the whole bracket is visible again without scrolling

#### Scenario: Wheel zoom
- **WHEN** a visitor scrolls the mouse wheel up over the bracket canvas
- **THEN** the bracket zooms in around the pointer and the page does not scroll
- **WHEN** they scroll the wheel down
- **THEN** the bracket zooms out around the pointer

#### Scenario: Sideways scroll pans
- **WHEN** a visitor with a zoomed-in bracket scrolls sideways over the canvas
- **THEN** the bracket pans sideways and does not zoom

#### Scenario: Pinch on a large touch screen
- **WHEN** a visitor on a touch screen at least 1024 pixels wide pinches out with two fingers on the bracket
- **THEN** the bracket zooms in around the pinch, inside the canvas

#### Scenario: Zoom limits
- **WHEN** a visitor keeps zooming in
- **THEN** the bracket stops growing at twice its natural size and the zoom in button is disabled

#### Scenario: Pinch on a phone
- **WHEN** a visitor on a phone pinches or swipes over the bracket
- **THEN** the page itself zooms or scrolls as usual, and no zoom controls are shown

### Requirement: Champion picture
Wherever the website shows a decided tournament's champion (the tournament list, the tournament page's details and the bracket's champion slot), it SHALL show each champion emcee's picture beside the name, or a placeholder when that emcee has no picture. While the champion is shown as "Hidden" or "—", no picture SHALL be shown.

#### Scenario: Champion with a picture
- **WHEN** Batas won Isabuhay 2026 and has a picture
- **THEN** the list row, the tournament page and the bracket show Batas's picture next to "Batas"

#### Scenario: Champion without a picture
- **WHEN** the champion has no picture
- **THEN** a placeholder is shown in its place next to the name

#### Scenario: Results hidden
- **WHEN** Hide results is on
- **THEN** the champion shows "Hidden" with no picture

### Requirement: Suggesting a tournament correction

The tournament page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Tournament name", "League", "Format", "Bracket size", "Commenced", "Dates", "Status", "Champion", "Picture", "Bracket" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. While results are hidden, the form SHALL list the champion as "Hidden" and the bracket as "Results hidden". Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending tournament feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Tournament · Facts" and link to the tournament.

#### Scenario: Reporting a wrong champion

- **WHEN** a signed-in fan opens "Suggest a correction" on a tournament page, picks "Champion", writes "Batas won the final" and sends it
- **THEN** a pending tournament feedback item with field `facts` and content "Champion: Batas won the final" is stored, and the form says it was sent for review with a link to the Feedbacks page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Bracket size" on a 16-entrant tournament
- **THEN** the form shows "16 entrants" as what is listed now

#### Scenario: Results hidden

- **WHEN** a visitor with Hide results on opens the form and picks "Champion"
- **THEN** the form shows "Hidden" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending a tournament correction
- **THEN** the item reads "Tournament · Facts" with the tournament's name, linking to the tournament page

### Requirement: Champions table
Above its cards, `/tournaments` SHALL show a table of the listed tournaments that have a champion, in the list's order, with the year (year commenced, or the year of its last date), the tournament, the champion and the runner-up (the losing side of the final). The tournament and every emcee SHALL link to their page. The table SHALL be in the server HTML, SHALL follow the page's filters and SHALL be left out when no listed tournament has a champion. While Hide results is on, champions and runners-up SHALL show "Hidden".

#### Scenario: Champions by year
- **WHEN** a crawler reads `/tournaments`
- **THEN** the HTML has a table with a row for 2025 linking Isabuhay 2025, its champion Katana and its runner-up Lhipkram

#### Scenario: Undecided tournament
- **WHEN** Isabuhay 2026 has no champion
- **THEN** it has a card but no row in the table

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens `/tournaments`
- **THEN** the table names no champion and no runner-up

### Requirement: Tournament summary
A tournament page with a recorded champion SHALL say above its bracket who won, who they beat in the final and who lost in the semifinals, in the page as first served. While results are hidden the summary SHALL NOT be shown. A tournament without a champion SHALL have no summary.

#### Scenario: Decided tournament
- **WHEN** a crawler reads `/tournaments/isabuhay-2013`
- **THEN** the HTML says "Aklas won Isabuhay 2013, beating BLKD in the final. Semifinalists: Sinio, Flict-G."

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens that page
- **THEN** the summary is not shown until they reveal the results

#### Scenario: No champion yet
- **WHEN** a visitor opens a tournament whose final has no winner
- **THEN** no summary is shown

### Requirement: Bracket round headings
On a tournament page every round name in the bracket SHALL be a third-level heading under "The bracket". The two halves of a round SHALL be told apart in the heading's text for screen readers.

#### Scenario: Page outline
- **WHEN** a screen reader lists the headings of a 16-entrant tournament page
- **THEN** it finds Elimination, Quarterfinals and Semifinals for the left bracket and for the right bracket, and Finals

### Requirement: Previous and next tournament
A tournament page SHALL link to the same league's tournament before it and after it, by year commenced (or the year of its last date), each by name, in the page as first served. Tournaments of the same year SHALL follow each other by start date, then name. A side with no tournament SHALL be left out.

#### Scenario: Middle of the series
- **WHEN** a visitor opens Isabuhay 2014
- **THEN** the page links to Isabuhay 2013 as the previous tournament and Isabuhay 2015 as the next

#### Scenario: First of the series
- **WHEN** a visitor opens Isabuhay 2013
- **THEN** only the next tournament is linked

### Requirement: Links in a small bracket
Inside the zoom canvas, links in the bracket SHALL open pages only while the bracket is large enough for each to have its own 24 CSS pixels of height. Below that size, a tap or click on the bracket SHALL bring it to its natural size around that point, the links SHALL be left out of the keyboard order, and the canvas SHALL show a hint to zoom in. The links SHALL stay in the page as first served. Outside the canvas, on narrower screens, the links SHALL always open pages.

#### Scenario: Clicking a small fitted bracket
- **WHEN** a visitor on a laptop clicks a match in a 32-entrant bracket fitted below 75%
- **THEN** no page opens and the bracket is shown at its natural size with that match in view

#### Scenario: Opening an emcee
- **WHEN** that visitor then clicks an emcee's name
- **THEN** the emcee's page opens

#### Scenario: Laptop
- **WHEN** a visitor opens a 16-entrant bracket on a laptop where it fits at 75% or more
- **THEN** its links open pages at once and no hint is shown

#### Scenario: Keyboard
- **WHEN** a keyboard user viewing a bracket fitted below 75% presses the zoom in button once
- **THEN** the bracket's links can be reached with the Tab key

#### Scenario: Tapping the fitted bracket on a phone
- **WHEN** a visitor on a phone taps an emcee's name in the bracket
- **THEN** the emcee's page opens at once

### Requirement: Champion's route
In a decided tournament the bracket SHALL draw the champion's side of every match they won, and the connector lines between those matches, in the accent colour, and SHALL show the champion's picture and name directly above the Finals match. While results are hidden or there is no champion, no route SHALL be drawn.

#### Scenario: Decided tournament
- **WHEN** Poison13 won a 16-entrant tournament
- **THEN** Poison13's side is highlighted in Elimination, Quarterfinals, Semifinals and Finals, the lines joining those matches are highlighted, and Poison13's picture and name are above the Finals match

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens that tournament
- **THEN** no side and no line is highlighted

### Requirement: Champion opens the emcee's profile
In a tournament page's details, a shown champion SHALL stand apart from the other facts, directly under the tournament's name, and its picture and name together SHALL link to that emcee's profile. Each emcee of a winning 2 on 2 team SHALL have their own link. The link SHALL look clickable without hovering and be in the page as first served. While the champion is shown as "Hidden" or "—", it SHALL be plain text among the other facts.

#### Scenario: Opening the champion
- **WHEN** a visitor on a tournament won by Steven clicks Steven's picture or name in the page's details
- **THEN** Steven's emcee page opens

#### Scenario: Winning team
- **WHEN** a 2 on 2 tournament has a champion
- **THEN** each of the two emcees links to their own page

#### Scenario: Hidden champion
- **WHEN** a visitor with Hide results on opens a decided tournament
- **THEN** the details read "Hidden" for the champion and link to no emcee
