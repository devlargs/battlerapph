## ADDED Requirements

### Requirement: Verse group reference links
Clicking the chip of a referenced verse group in another battle SHALL pause the video being watched and open that battle's watch mode in the same tab, with its lyrics at the group's first line and its video playing from there. If the browser refuses to start the video, it SHALL wait at that time. Opening the chip in a new tab with the browser's own controls SHALL keep working.

#### Scenario: Group of another battle
- **WHEN** a visitor watching a battle clicks the chip of "12 month bars", which starts at 18:21 in Mhot vs Onaks
- **THEN** the video pauses, watch mode of Mhot vs Onaks opens in the same tab, and its video plays from 18:21

#### Scenario: Going back
- **WHEN** the visitor left the first battle at 5:10 and presses the browser's Back button
- **THEN** the first battle's watch mode opens at 5:10

#### Scenario: Shared address
- **WHEN** the address of the opened watch page is copied and opened by someone else
- **THEN** it opens at 18:21 like any watch link with a start time

### Requirement: Verse group of the same battle
Clicking the chip of a referenced verse group of the battle being watched SHALL move the video to the group's first line, play it and bring that line into view, without leaving the page.

#### Scenario: Group earlier in the battle
- **WHEN** a visitor clicks the chip of a group that starts at 2:45 of the same battle
- **THEN** the video plays from 2:45 and that line is in view

### Requirement: A single-emcee filter never hides an opened group
Opening a verse group from its chip SHALL turn the single-emcee filter off when the group is in another battle, or when the filter hides the group's first line.

#### Scenario: Filtered to the other emcee
- **WHEN** a visitor follows only Onaks and clicks the chip of a group of Mhot in the same battle
- **THEN** the filter goes back to All and the video plays from the group

### Requirement: Verse group chip names the battle
The chip of a referenced verse group SHALL show the group's name, followed by the battle's name when the group is in another battle.

#### Scenario: Group of another battle
- **WHEN** a line references "12 month bars" of Mhot vs Onaks in another battle
- **THEN** its chip contains "12 month bars · Mhot vs Onaks"
