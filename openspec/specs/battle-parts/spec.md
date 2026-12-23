# battle-parts Specification

## Purpose

Lets one battle that was uploaded as several YouTube videos (FlipTop's early "pt. 1 / pt. 2" uploads) count, list and show as one battle, while rematches stay separate battles.

## Requirements

### Requirement: What a battle part is
A battle part SHALL be a later video of the same battle (part 2, 3, …) linked to its main battle (part 1). This is meant for early split uploads, mostly FlipTop in 2010–2011, where one battle was posted as several videos. A rematch between the same emcees SHALL NOT be a part: it is a separate battle with its own result.

#### Scenario: Early split upload
- **WHEN** "Loonie vs Zaito pt. 2" (Ahon, 2010-05-15) is linked to "Loonie vs Zaito pt. 1"
- **THEN** the two videos are one battle, with "pt. 1" as the main battle and "pt. 2" as part 2

#### Scenario: Rematch stays separate
- **WHEN** "Lhipkram vs Jonas" (Bwelta Balentong 5, 2018) and "Lhipkram vs Jonas 2" (Unibersikulo 9, 2021) both exist
- **THEN** they are two battles, each listed and counted on its own

### Requirement: The event date decides what can be a part
A battle SHALL only be linked as a part of a main battle in the same event, and that event SHALL have a date. A main battle cannot itself be a part, and each part number (2 or higher) SHALL be used once per main battle. Any other link SHALL be rejected.

#### Scenario: Different event or date
- **WHEN** an admin links a battle to a main battle from another event (a different date)
- **THEN** the save is rejected as not a part of that battle

#### Scenario: Event without a date
- **WHEN** an admin links two battles of an event that has no date
- **THEN** the save is rejected

#### Scenario: Chained parts
- **WHEN** an admin links a battle to a battle that is itself a part
- **THEN** the save is rejected

#### Scenario: Moving the main battle
- **WHEN** an admin moves a main battle that has parts to another event
- **THEN** the save is rejected until its parts are unlinked

### Requirement: The result lives on the main battle
A part SHALL NOT have a winner, and parts SHALL NOT count toward any record. A part's page SHALL show the main battle's result.

#### Scenario: Winner on a part
- **WHEN** an admin saves a part with a winner
- **THEN** the save is rejected

#### Scenario: Part page result
- **WHEN** a visitor opens part 2 of a battle whose main battle has a winner
- **THEN** the page shows that winner as the battle's result

### Requirement: A battle is listed and counted once
Emcee battle history, event battle lists, battle browsing and search, the home page's recent battles and the site's battle count SHALL include main battles and SHALL leave out their parts. A battle's views on those lists SHALL be the total across the main battle and its parts. A part's own page and its lyric lines stay reachable and searchable.

#### Scenario: Emcee history
- **WHEN** a visitor opens Zaito's profile
- **THEN** Loonie vs Zaito appears once, with the views of both videos added together

#### Scenario: Lyric search
- **WHEN** a visitor searches for a line from part 2
- **THEN** the line result links to part 2's page

### Requirement: Part navigation on the battle page
The page of a battle that has parts, and the page of each part, SHALL show the battle's videos as Part 1, Part 2, … in order, mark the current one and link to the others. Each page SHALL show its own video's YouTube stats.

#### Scenario: Moving between parts
- **WHEN** a visitor on part 1 picks Part 2
- **THEN** part 2's page opens with its own video and transcript

### Requirement: Admins link parts
The admin battle form SHALL let an admin set the main battle a battle is part of, choosing only from battles of the same event that are not themselves parts, and set the part number. The "Part of" field SHALL only be shown when the battle's event was held in 2010 or 2011 (Philippine date), or when the battle is already linked as a part. When a main battle is set, the form SHALL hide the winner field and save no winners.

#### Scenario: Linking a part
- **WHEN** an admin sets "Part of" to "Dello vs Target pt. 1" with part number 2 on "Dello vs Target pt. 2"
- **THEN** the battle saves as part 2 of that battle with no winners

#### Scenario: Event from 2010–2011
- **WHEN** an admin edits a battle whose event was held on 2011-03-12
- **THEN** the form shows the "Part of" field

#### Scenario: Event from another year
- **WHEN** an admin edits a battle whose event was held in 2018, or whose event has no date, or picks no event yet
- **THEN** the form does not show the "Part of" field

#### Scenario: Existing part outside 2010–2011
- **WHEN** an admin edits a battle already linked as a part whose event is not from 2010–2011
- **THEN** the form still shows the "Part of" field so the link can be cleared

### Requirement: Parts share the main battle's promo setting
A part SHALL have the same promo setting as its main battle. Changing a main battle's promo SHALL change its parts' promo in the same save, and linking a battle as a part SHALL give it its main battle's promo setting.

#### Scenario: Main battle made promo
- **WHEN** an admin switches promo on for a main battle that has a part 2
- **THEN** part 2 is promo too

#### Scenario: Linking a part
- **WHEN** an admin links a non-promo battle as part 2 of a promo main battle
- **THEN** the part is saved as promo
