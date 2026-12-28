# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Range lines are added to the open transcript`
- TO: `### Requirement: Range lines replace the lines in the range`

## MODIFIED Requirements

### Requirement: Range lines replace the lines in the range
The lines of a range SHALL follow the same line format, cleaning and splitting rules as a generated battle, with times counted from the start of the video. They SHALL replace every line in the editor, hidden or not, whose time is at or after the start and before the end, as one edit that Undo takes back. Lines outside the range and their unsaved edits SHALL be kept, and nothing SHALL be stored until the superadmin saves.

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

### Requirement: Range form and result are clear
The form SHALL say how many existing lines lie in the chosen range and that they will be replaced. Once the new lines are in, a message SHALL say how many there are and how many lines they replaced, and name the stretches of 60 seconds or more of the range without a line.

#### Scenario: Range overlaps existing lines
- **WHEN** 12 existing lines have a time in the chosen range
- **THEN** the form says that 12 lines will be replaced

#### Scenario: Lines added
- **WHEN** a range has yielded 400 lines and replaced 240
- **THEN** a message says 400 lines were added, 240 were replaced, and they have to be saved

## ADDED Requirements

### Requirement: Replaced lines leave nothing behind
Rhyme tags and references of a replaced line SHALL be removed with it. A verse group that loses its first or last lines to a range SHALL cover its remaining lines, and one whose lines were all replaced SHALL be removed.

#### Scenario: Group inside the range
- **WHEN** every line of a verse group is replaced
- **THEN** the group is gone and the transcript can be saved

#### Scenario: Group partly in the range
- **WHEN** the last 3 of a verse group's 8 lines are replaced
- **THEN** the group covers its first 5 lines

### Requirement: No result replaces nothing
A range that fails, is stopped or has no speech SHALL leave the transcript unchanged.

#### Scenario: No speech in the range
- **WHEN** no speech is found in a range that has 12 lines
- **THEN** the form says so and the 12 lines are still there
