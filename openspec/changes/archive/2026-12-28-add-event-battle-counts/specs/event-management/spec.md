# event-management Delta

## MODIFIED Requirements

### Requirement: Event list
The Events page SHALL search by name, filter by completeness, sort by name or date, and show league, location ("N/A" if none), date, main event ("N/A" if none), number of battles, videos and picture. The Videos column SHALL read "videos/battles": how many of the event's battles have a video, out of all of them. A battle uploaded in parts SHALL count once and SHALL have a video when any of its parts has one. Promo battles SHALL count.

#### Scenario: Sorting by date
- **WHEN** an admin sorts by date
- **THEN** events are ordered by their date

#### Scenario: Main event shown
- **WHEN** an event has a main event
- **THEN** its row shows that battle's name in the Main Event column

#### Scenario: No main event
- **WHEN** an event has no main event
- **THEN** its Main Event column shows "N/A"

#### Scenario: Some battles have a video
- **WHEN** an event has 10 battles and 3 of them have a video
- **THEN** its row shows "10" under Battles and "3/10" under Videos

#### Scenario: No battles
- **WHEN** an event has no battles
- **THEN** its row shows "0" under Battles and "0/0" under Videos

#### Scenario: Battle in two parts
- **WHEN** an event's only battle was uploaded in two parts, each with a video
- **THEN** its row shows "1" under Battles and "1/1" under Videos

## ADDED Requirements

### Requirement: Battle videos filter
The Events page SHALL offer a "Battle videos" dropdown in the Advanced filters panel with the options "No battles yet", "No videos yet" (has battles, none with a video), "Some videos missing" (at least one battle with a video and one without) and "All videos added". Picking several SHALL list the events that match any of them. It SHALL combine with the search, the other filters and sorting, and Clear filters SHALL empty it.

#### Scenario: Events with work left
- **WHEN** events show 0/0, 0/10, 3/10 and 10/10 and an admin picks "No videos yet" and "Some videos missing"
- **THEN** only the events showing 0/10 and 3/10 are listed

#### Scenario: Events without battles
- **WHEN** an admin picks "No battles yet"
- **THEN** only events showing 0/0 are listed, not those showing 0/10

#### Scenario: Nothing matches
- **WHEN** an option is picked and no event matches
- **THEN** the list says no events match the filters
