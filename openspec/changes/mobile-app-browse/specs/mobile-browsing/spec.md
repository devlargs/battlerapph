# Spec Delta

## Purpose

Defines how people browse Battle Rap PH in the mobile app on Android and iOS: navigation, lists, detail screens, search, sharing, and what the app shows when something is missing or fails.

## ADDED Requirements

### Requirement: Same data as the website
Every screen SHALL show the same records, counts, sort orders and search results as the matching website page, from the same database queries. The app SHALL NOT require signing in for anything in this capability.

#### Scenario: Battle list matches the website
- **WHEN** the app and the website list battles with the same query and sort
- **THEN** both show the same battles in the same order

### Requirement: Bottom tabs
The app SHALL show a bottom tab bar with Home, Battles, Emcees, Events and More. More SHALL lead to Locations, Stats, About, Submissions, Terms and Privacy. Tapping the active tab SHALL scroll its screen back to the top.

#### Scenario: Opening venues
- **WHEN** a user taps More and then Locations
- **THEN** the venue list opens

#### Scenario: Tapping the active tab
- **WHEN** a user scrolled down the battle list taps Battles again
- **THEN** the list scrolls back to the top

### Requirement: Home screen
The home screen SHALL show the same sections as the website's home page: the featured battle of the month (or "No featured battle this month"), the database totals, freshly transcribed battles, most-watched battles, emcees, latest events, venues and a search prompt.

#### Scenario: Featured battle
- **WHEN** a battle is featured for the current month
- **THEN** the home screen shows it first, with its league, matchup and views, and tapping it opens the battle screen

### Requirement: Lists load as you scroll
The battle, emcee and event lists SHALL offer the website's search box (applied 300 ms after typing stops), sorts and filters, and SHALL load the next page when the user nears the end, until every result is shown. Changing the search, sort or a filter SHALL start again from the top.

#### Scenario: Scrolling to the end
- **WHEN** a user scrolls near the end of a battle list with more results
- **THEN** the next results are added below without leaving the screen

#### Scenario: No results
- **WHEN** a battle search matches nothing
- **THEN** the list says "No battles match" the query and offers "Clear filter"

#### Scenario: Pull to refresh
- **WHEN** a user pulls down at the top of a list
- **THEN** the list is reloaded

### Requirement: Detail screens
Emcee, event and venue screens SHALL show the same information as the website's emcee, event and venue pages. A venue with a map SHALL offer "Open in Maps", which opens the device's maps app at the venue, instead of an embedded map.

#### Scenario: Emcee battles filter
- **WHEN** a user filters an emcee's battles by a league
- **THEN** only that emcee's battles in that league are listed

#### Scenario: Venue map
- **WHEN** a user taps "Open in Maps" on a venue
- **THEN** the device's maps app opens at that venue

### Requirement: Stats screen
The Stats screen SHALL show the seven reference leaderboards of the website's `/stats`. A line entry SHALL open the battle screen's Lyrics tab at that line's time.

#### Scenario: Opening a line entry
- **WHEN** a user taps a line in the Lines leaderboard
- **THEN** the battle screen opens on Lyrics, playing from that line

### Requirement: Search
A search button in each tab's header SHALL open a full-screen search that queries 300 ms after typing stops and shows up to 4 emcees, 4 battles, 3 events and 8 verse lines in groups, as on the website. A verse result SHALL open the battle screen at that line.

#### Scenario: Searching a verse
- **WHEN** a user searches a phrase and taps a verse result
- **THEN** the battle screen opens with the video at that line's time

#### Scenario: Blank query
- **WHEN** the search box is empty or only spaces
- **THEN** no search runs and no results are shown

### Requirement: Sharing
Battle, emcee, event and venue screens SHALL offer Share, which opens the device's share sheet with the matching `battlerapph.com` address.

#### Scenario: Sharing a battle
- **WHEN** a user taps Share on a battle
- **THEN** the share sheet opens with the battle's website address

### Requirement: Not found and errors
A battle, emcee, event or venue that does not exist SHALL show "Page not found" with a way back to Home. When loading fails, the screen SHALL show "Something went wrong" with "Try again", and SHALL NOT show the error's message or code.

#### Scenario: Deleted battle
- **WHEN** a user opens a link to a battle that no longer exists
- **THEN** the app shows "Page not found" and a button back to Home

#### Scenario: Offline
- **WHEN** a screen fails to load because the device is offline
- **THEN** it shows "Something went wrong" with "Try again", and trying again after reconnecting loads it

### Requirement: Theme follows the device
The app SHALL use the light or dark theme to match the device setting, and SHALL switch when the device setting changes. It SHALL use the same colour palette as the website.

#### Scenario: Device switches to dark
- **WHEN** the device changes to dark mode while the app is open
- **THEN** the app switches to its dark theme

### Requirement: No tracking
The app SHALL NOT collect analytics, advertising identifiers or crash reports that identify the user.

#### Scenario: Browsing
- **WHEN** a user browses any screen
- **THEN** no analytics or tracking request is sent
