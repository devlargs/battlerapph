## ADDED Requirements

### Requirement: Event pictures in the event picker
The admin's event picker SHALL show a small picture of each event beside its name in the list, and the picked event's picture inside the field. Pictures in the list SHALL load only as they come into view. An event with no picture, or whose picture cannot be loaded, SHALL still be listed and selectable.

#### Scenario: Picked event has a poster
- **WHEN** an admin picks an event that has a poster in "Add multiple battles"
- **THEN** the field shows a small picture of the poster beside the event's name

#### Scenario: Event with no picture
- **WHEN** an admin picks an event that has no picture
- **THEN** the event's name is shown in the field with no picture and no preview

### Requirement: Event picture preview in the event picker
Hovering a picture in the event picker SHALL show a large, uncropped preview of it, and so SHALL moving keyboard focus to the picture in the field. The preview SHALL close when the pointer or focus leaves, and SHALL NOT change the selection or block clicks.

#### Scenario: Checking the picked event
- **WHEN** an admin hovers the picture of the picked event
- **THEN** a large preview of the poster appears, and it closes when the pointer leaves

#### Scenario: Checking an event before picking it
- **WHEN** an admin opens the event picker and hovers the picture beside an event's name
- **THEN** a large preview of that event's poster appears and the selection does not change
