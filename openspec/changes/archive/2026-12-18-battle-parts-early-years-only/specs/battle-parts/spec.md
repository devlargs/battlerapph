# Spec Delta

## MODIFIED Requirements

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
