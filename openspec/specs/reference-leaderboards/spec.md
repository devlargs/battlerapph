# reference-leaderboards Specification

## Purpose
Defines the `/stats` page ranking the emcees, events, leagues, lines and verse groups that battles reference or parody most.

## Requirements

### Requirement: Leaderboard sections
`/stats` SHALL show "Reference leaderboards" with up to 20 entries in each of seven sections: Emcees, Events, Leagues, Lines, Verse groups, Parodied lines and Parodied verse groups, each entry showing rank, label and reference count.

#### Scenario: Most referenced emcee
- **WHEN** one emcee is the target of the most emcee highlights
- **THEN** that emcee is ranked 1 in the Emcees section

### Requirement: What is counted
Emcees, events and leagues SHALL count highlight references to them; Lines SHALL count line references; Parodied lines SHALL count line parodies; Verse groups SHALL count verse-group references and highlights; Parodied verse groups SHALL count verse-group parodies.

#### Scenario: Parody is counted separately
- **WHEN** a line is parodied twice and referenced once
- **THEN** it has 2 in Parodied lines and 1 in Lines

### Requirement: Line labels
Line entries SHALL be labelled with the line text, cut to 72 characters followed by "…" when longer, and SHALL link to watch mode at that line's time.

#### Scenario: Long line
- **WHEN** a referenced line has 100 characters
- **THEN** its label shows the first 72 characters and "…"
