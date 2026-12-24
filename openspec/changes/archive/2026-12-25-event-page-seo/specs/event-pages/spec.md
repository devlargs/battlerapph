# Spec Delta

## ADDED Requirements

### Requirement: Event results
Each battle on an event page SHALL state its result in words, "<winners> def. <the others>", or its match-up when no result is recorded, with each emcee linking to their profile. The results SHALL be in the page as first served. While Hide results is on and the visitor has not revealed them, every battle SHALL show its match-up only, results SHALL NOT be visible at any moment while the page loads, and a button SHALL reveal them when at least one is recorded.

#### Scenario: Recorded result
- **WHEN** a visitor opens Unibersikulo 7, where Mhot beat Batas
- **THEN** that battle reads "Mhot def. Batas"

#### Scenario: Team battle
- **WHEN** Loonie and Abra beat Shehyee and Smugglaz
- **THEN** the battle reads "Loonie & Abra def. Shehyee & Smugglaz"

#### Scenario: No recorded result
- **WHEN** a battle has no recorded winner
- **THEN** it reads as its match-up, "Batas vs Mhot"

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on opens an event with recorded results
- **THEN** no winner is named until they press "Reveal results"

### Requirement: Event introduction
An event page with battles SHALL introduce the event in words: its league, date, venue, number of battles and emcees, and its most viewed battle when views are recorded. The introduction SHALL be in the page as first served and SHALL NOT name a winner.

#### Scenario: Introduction
- **WHEN** a visitor opens Unibersikulo 7 with 7 battles between 14 emcees
- **THEN** the page says it was a FlipTop battle rap event on August 10, 2019 at TIU Theater with 7 battles and 14 emcees, and names the most viewed battle

### Requirement: Previous and next event
An event page SHALL link to the same league's event before it and after it by date, each with its name and date, in the page as first served. Events on the same day SHALL follow each other by name. A side with no event SHALL be left out.

#### Scenario: Middle event
- **WHEN** a visitor opens a FlipTop event held between two others
- **THEN** "Previous event" links to the earlier one and "Next event" to the later one

#### Scenario: Two days on one date
- **WHEN** Ahon 14 Day 1 and Ahon 14 Day 2 are stored on the same date
- **THEN** the next event after Day 1 is Day 2

#### Scenario: Latest event
- **WHEN** a visitor opens the league's latest event
- **THEN** only "Previous event" is shown
