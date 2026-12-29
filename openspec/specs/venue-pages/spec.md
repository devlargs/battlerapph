# venue-pages Specification

## Purpose
Defines the public list of venues (locations) where battles were held and each venue's page.

## Requirements

### Requirement: Venue list
`/locations` SHALL list venues (up to 100) grouped under one heading per region, in the server HTML, each with picture, name as a heading below the region's, province and address. Regions SHALL run from most venues to fewest, equal ones by name, and venues with no region SHALL come last under "Region not recorded". Venues SHALL be alphabetical within a region. Each region heading SHALL be accompanied by its number of venues and the provinces they are in.

#### Scenario: Opening venues
- **WHEN** a visitor opens `/locations`
- **THEN** the region with the most venues comes first and its venues are listed alphabetically

#### Scenario: Region without scripts
- **WHEN** a crawler reads the server HTML of `/locations`
- **THEN** it finds a "Central Visayas" heading that names Cebu, followed by the venues in that region

#### Scenario: Venue with no region
- **WHEN** a venue has no region recorded
- **THEN** it is listed under "Region not recorded" after every region

### Requirement: Venue page
`/locations/<id or slug>` SHALL show the venue's name, place and address, the events held there with a total, an embedded map when a Google Maps embed address is set, and an "Open in Google Maps" link when the venue's place on Google Maps is known. An address Google does not allow in a frame SHALL NOT be framed, and neither SHALL an embed address whose map description is cut short or malformed (one Google answers with an error instead of a map); the server HTML SHALL already leave such a frame out. A venue with neither SHALL leave no empty space for a map. An unknown venue SHALL show "Venue not found".

#### Scenario: Venue with a map
- **WHEN** a visitor opens a venue that has a map embed address set
- **THEN** the map is shown under "On the map", with an "Open in Google Maps" link to the same place

#### Scenario: Venue with only a map link
- **WHEN** a visitor opens a venue that has a Google Maps link and no embed address
- **THEN** "On the map" shows the link and no empty box

#### Scenario: Venue with a broken embed address
- **WHEN** a visitor opens a venue whose embed address was cut off part-way through its map description, but still names the place
- **THEN** no map frame and no Google error are shown, and "On the map" shows only the "Open in Google Maps" link

#### Scenario: Venue with no usable map
- **WHEN** a venue has neither an embed address nor a Google Maps link
- **THEN** "On the map" is not shown and the events take the full width of the page

### Requirement: Suggesting a venue correction

The venue page SHALL offer "Suggest a correction" in its header, a form where the visitor picks which fact is wrong ("Venue name", "Region", "Province", "Address", "Picture", "Map", "Events held here" or "Something else"), sees what is listed now for that fact, and describes the fix in free text. Sending SHALL need a signed-in account and a passing reCAPTCHA check, and SHALL store a pending location feedback item with the field `facts` whose content starts with the fact's name. Signed-out visitors SHALL be able to open the form and write; the send button SHALL open sign-in and keep the draft. A description that is empty or longer than 1,000 characters SHALL NOT be sent. "Your feedback" in settings SHALL label it "Venue · Facts" and link to the venue.

#### Scenario: Reporting a wrong address

- **WHEN** a signed-in fan opens "Suggest a correction" on a venue page, picks "Address", writes "It moved to 12 Rizal St" and sends it
- **THEN** a pending location feedback item with field `facts` and content "Address: It moved to 12 Rizal St" is stored, and the form says it was sent for review with a link to the Feedbacks page

#### Scenario: Seeing what is listed

- **WHEN** the fan picks "Province" on a venue with no province set
- **THEN** the form shows "Not recorded" as what is listed now

#### Scenario: Signed out

- **WHEN** a signed-out visitor writes a correction and presses the send button
- **THEN** sign-in opens and the text is still there afterwards

#### Scenario: In settings

- **WHEN** the fan opens "Your feedback" after sending a venue correction
- **THEN** the item reads "Venue · Facts" with the venue's name, linking to the venue page

### Requirement: Region links
When venues span two or more groups, the list SHALL offer links at the top, one per group with its number of venues, that jump to that group's heading and have an address that can be shared (`/locations#central-visayas`).

#### Scenario: Jumping to a region
- **WHEN** a visitor taps "Davao Region" at the top of the list
- **THEN** the page moves to the Davao Region heading and every other venue stays on the page

### Requirement: Venue event count
Each venue in the list SHALL say as text how many events it held and the years of its first and last dated event in Philippine time, a single year when they are the same and no years when none is dated. A venue with no events SHALL say "No events recorded".

#### Scenario: Venue used for years
- **WHEN** a venue held 12 events, the first in 2015 and the last in 2024
- **THEN** its card reads "12 events, 2015 to 2024"

#### Scenario: Venue used once
- **WHEN** a venue held one event, in 2019
- **THEN** its card reads "1 event, 2019"

### Requirement: Venue summary
A venue page with events SHALL open with a summary in the server HTML: how many events and battles were held there, the years they span, the first and the latest dated event, and up to three emcees with the most battles there, each with their number of battles. Events and emcees SHALL link to their pages. A battle in parts SHALL count once. When no emcee battled there more than once, the summary SHALL name up to three emcees who battled there instead. Parts that are not known SHALL be left out.

#### Scenario: Venue used for years
- **WHEN** a venue held 12 events and 80 battles from 2015 to 2024
- **THEN** the summary says "12 events and 80 battles from 2015 to 2024", links the first and latest event, and links the three emcees with the most battles there

#### Scenario: Venue used once
- **WHEN** a venue held one event and nobody battled twice
- **THEN** the summary links that event once and names three emcees who battled there, without calling them the most frequent

#### Scenario: Venue with no events
- **WHEN** a venue has no events
- **THEN** no summary is shown

### Requirement: Venue search
`/locations` SHALL offer a search field that narrows the list as the visitor types to venues whose name, region, province or address contain every word typed, in any order, ignoring case, accents and punctuation. The initials of a region name of three or more words SHALL find that region's venues.

#### Scenario: Searching by city
- **WHEN** a visitor types "makati"
- **THEN** only venues with Makati in their name, place or address are listed, under their region, and the total is their number

#### Scenario: Accents and punctuation
- **WHEN** a visitor types "paranaque" or "b side"
- **THEN** venues in Parañaque, or the venue B-Side, are listed

#### Scenario: Words from different facts
- **WHEN** a visitor types "cebu bar"
- **THEN** a venue named "Apollo Sports Bar" in Cebu is listed

#### Scenario: Region initials
- **WHEN** a visitor types "NCR"
- **THEN** the venues of the National Capital Region are listed

### Requirement: Venue search results
Matching venues SHALL stay grouped by region, and the page's total, the region links and each region's count SHALL cover only them. Words that appear in a venue's name, province or address as typed, ignoring case, SHALL be marked. When no venue matches, the page SHALL say so and offer to clear the search.

#### Scenario: Counts follow the search
- **WHEN** a visitor's search matches 3 venues in 2 regions
- **THEN** the total reads 3 and there are 2 region links whose counts add up to 3

#### Scenario: Nothing matches
- **WHEN** a visitor types "zzzz"
- **THEN** the page says no venues match "zzzz", and "Clear search" brings every venue back

### Requirement: Venue search address
The search SHALL be kept in the address as `q` and SHALL be left out when empty. Opening such an address SHALL show the matching venues in the server HTML, and SHALL NOT be answered with a cached copy of a different search. The page SHALL then be marked `noindex, follow` with `/locations` as its canonical address. Region links SHALL keep the search.

#### Scenario: Shared search
- **WHEN** someone opens `/locations?q=cebu`
- **THEN** the server HTML lists only the venues that match "cebu", the field holds "cebu", and the page is marked `noindex, follow`

#### Scenario: Search that is a number
- **WHEN** someone opens `/locations?q=21`
- **THEN** the field holds "21" and Raised 21 is listed

#### Scenario: Region link during a search
- **WHEN** a visitor searches "bar" and taps a region link
- **THEN** the page moves to that region and the search stays

### Requirement: Incomplete venues are hidden
A venue whose Complete switch is off SHALL NOT be shown on the public website. It SHALL be left out of the `/locations` list and its total, the home page's top venues, the sitemap and the site's venue count. Its page SHALL answer "Venue not found" like an unknown venue. Event, battle, emcee and tournament pages, event lists and search results SHALL show an event held there as having no venue recorded, with no venue name, link or address. The admin console SHALL keep listing every venue.

#### Scenario: Venue list
- **WHEN** a venue is not complete
- **THEN** `/locations` does not list it and its total does not count it

#### Scenario: Venue page
- **WHEN** someone opens the page of a venue that is not complete
- **THEN** the page says "Venue not found" and answers 404

#### Scenario: Event held there
- **WHEN** a visitor opens an event or one of its battles whose venue is not complete
- **THEN** no venue name, address or venue link is shown for it

#### Scenario: Sitemap
- **WHEN** a crawler reads the venue sitemap
- **THEN** it lists only complete venues

#### Scenario: Venue completed
- **WHEN** an admin switches a venue's Complete on
- **THEN** it appears on the list, its page and the events held there again
