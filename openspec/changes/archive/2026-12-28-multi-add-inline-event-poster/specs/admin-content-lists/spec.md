# Spec Delta

## ADDED Requirements

### Requirement: Event poster in Add multiple battles
"Add multiple battles" SHALL show the picked event's whole picture, uncropped, without hovering, and keep it on screen beside the lineup while there is room, or between the event field and the lineup on a narrow screen. An event with no picture, or whose picture cannot be loaded, SHALL leave no empty space.

#### Scenario: Picking an event with a poster
- **WHEN** an admin picks an event that has a poster in "Add multiple battles"
- **THEN** the whole poster appears beside the lineup and stays while the lineup is typed

#### Scenario: Picking another event
- **WHEN** the admin then picks a different event
- **THEN** the poster of the new event replaces the old one

#### Scenario: Event without a poster
- **WHEN** an admin picks an event that has no picture, or whose picture cannot be loaded
- **THEN** no poster is shown and the fields use the full width of the window

## MODIFIED Requirements

### Requirement: Event pictures in the event picker
The admin's event picker SHALL show a small picture of each event beside its name in the list, and the picked event's picture inside the field, except in "Add multiple battles", which shows the whole poster instead. Pictures in the list SHALL load only as they come into view. An event with no picture, or whose picture cannot be loaded, SHALL still be listed and selectable.

#### Scenario: Picked event has a poster
- **WHEN** an admin picks an event that has a poster in the battle form
- **THEN** the field shows a small picture of the poster beside the event's name

#### Scenario: Event with no picture
- **WHEN** an admin picks an event that has no picture
- **THEN** the event's name is shown in the field with no picture and no preview

### Requirement: Event picture preview in the event picker
Hovering a picture in the event picker SHALL show a large, uncropped preview of it, and so SHALL moving keyboard focus to the picture in the field. The preview SHALL close when the pointer or focus leaves, and SHALL NOT change the selection or block clicks.

#### Scenario: Checking the picked event
- **WHEN** an admin hovers the picture of the picked event in the battle form
- **THEN** a large preview of the poster appears, and it closes when the pointer leaves

#### Scenario: Checking an event before picking it
- **WHEN** an admin opens the event picker and hovers the picture beside an event's name
- **THEN** a large preview of that event's poster appears and the selection does not change
