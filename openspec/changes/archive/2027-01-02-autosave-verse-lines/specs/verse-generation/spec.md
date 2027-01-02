## MODIFIED Requirements

### Requirement: Range lines replace the lines in the range
The lines of a range SHALL follow the same line format, cleaning and splitting rules as a generated battle, with times counted from the start of the video. They SHALL replace every line in the editor, hidden or not, whose time is at or after the start and before the end, as one edit that Undo takes back. Lines outside the range and their unsaved edits SHALL be kept, and nothing SHALL be stored until the lines are saved, by the Save button or by the automatic save after a line edit.

#### Scenario: Redo a part
- **WHEN** a superadmin generates 10:00 to 12:00 on a transcript with 40 lines in that range
- **THEN** those 40 lines are gone, the new lines are in their place, and the lines before 10:00 and from 12:00 on are as before

#### Scenario: Append the missing half
- **WHEN** a superadmin generates 17:56 to the end on a transcript whose last line is at 17:56
- **THEN** the new lines replace that last line and follow the lines before it with their times in the video, and Save stores the whole transcript

#### Scenario: Hole in the middle
- **WHEN** the range lies between two existing lines
- **THEN** the new lines are placed between them and no line is replaced

#### Scenario: Unsaved edits
- **WHEN** a line outside the range was edited but not saved while the range was being transcribed
- **THEN** the edit is still there after the new lines are added

#### Scenario: Undo
- **WHEN** the superadmin clicks Undo after the lines were replaced
- **THEN** the new lines are gone and the replaced lines are back with their rhyme tags, references and verse groups
