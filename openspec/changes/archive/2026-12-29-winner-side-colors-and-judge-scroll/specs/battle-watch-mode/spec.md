# Spec Delta

## ADDED Requirements

### Requirement: Speaker colours follow the result
When a battle has a decided result, watch mode SHALL colour the winning side's emcees blue and every other side's red, in the navigation, speaker names, verse groups and the current line's time, whatever order they are listed in. When no result singles out a side, or while Hide results is on, every emcee SHALL have the same neutral colour. People who are not in the battle, such as judges, SHALL always be neutral.

#### Scenario: Winning side listed second
- **WHEN** a visitor watches "Loonie/Abra vs Shehyee/Smugglaz", which Shehyee and Smugglaz won
- **THEN** "Shehyee/Smugglaz" is blue and "Loonie/Abra" is red

#### Scenario: No winner recorded
- **WHEN** a visitor watches a battle with no recorded winner
- **THEN** neither emcee is blue or red

#### Scenario: Results hidden
- **WHEN** a visitor with Hide results on watches a decided battle
- **THEN** neither emcee is blue or red

### Requirement: Reaching every speaker of a round
When the names under "Speaking" do not fit their row, the row SHALL scroll sideways by touch, and a visitor with a mouse or trackpad SHALL get previous and next buttons beside the "Speaking" label. Each button SHALL move the row along, and SHALL be disabled when that end is reached. When the speaker changes, the row SHALL bring the current speaker into view. When all names fit, or the navigation is collapsed, the buttons SHALL NOT be shown.

#### Scenario: Judges past the edge
- **WHEN** a visitor with a mouse opens the judging round of "Poison13 vs Keelan" and only GL and Zend Luke fit
- **THEN** pressing the next button brings the following judges into view, and they can be clicked

#### Scenario: On a phone
- **WHEN** a visitor swipes the row on a phone
- **THEN** the following judges come into view and can be tapped, and the expand and collapse button stays on screen

#### Scenario: End of the row
- **WHEN** the last judge is in view
- **THEN** the next button is disabled

#### Scenario: Next judge starts speaking
- **WHEN** playback reaches a judge whose name is past the edge
- **THEN** the row moves to show that judge's name

#### Scenario: Names that fit
- **WHEN** a round has two emcees and both names fit
- **THEN** no previous or next button is shown
