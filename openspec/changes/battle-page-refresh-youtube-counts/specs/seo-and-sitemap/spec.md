## ADDED Requirements

### Requirement: Recounts are not updates
A recount of a battle's YouTube views and likes SHALL NOT change the last-modified date the sitemap gives for the battle or for its year page.

#### Scenario: Battle recounted
- **WHEN** a battle last edited on 1 December is recounted on 25 December
- **THEN** the sitemap still gives 1 December for the battle
