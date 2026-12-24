## ADDED Requirements

### Requirement: Brand intro
The home page SHALL open with a brand intro above the featured battle: a heading "Battle Rap PH", the page's only top-level heading, and a sentence that names "Battle Rap Philippines" and says the archive holds battles, emcees, events and venues with searchable lyrics, using the site counts once they are known. The featured battle's match-up SHALL be a second-level heading. The footer's description of the site SHALL also name "Battle Rap Philippines".

#### Scenario: One top-level heading
- **WHEN** a search engine reads the home page with a featured battle set
- **THEN** the only top-level heading is "Battle Rap PH" and the featured match-up is a second-level heading

#### Scenario: Intro names the archive
- **WHEN** a visitor opens the home page and the archive holds 1,200 battles
- **THEN** the intro names "Battle Rap Philippines" and mentions the 1,200 battles

#### Scenario: Counts not loaded
- **WHEN** the site counts cannot be loaded
- **THEN** the intro still shows, without numbers
