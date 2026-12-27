## ADDED Requirements

### Requirement: Exact YouTube views on hover
Every admin table that shows a battle's YouTube views in short form SHALL show the exact stored count, with commas between thousands, in a tooltip while the value is hovered or touched. The table itself SHALL keep showing the short form. A battle with no recorded views SHALL show 0 in both.

#### Scenario: Hovering views on the Battles page
- **WHEN** an admin hovers "4.3m" in the Youtube Views column of a battle with 4321321 views
- **THEN** a tooltip shows "4,321,321" and the cell still shows "4.3m"

#### Scenario: Hovering views on the Verses page
- **WHEN** an admin hovers "1.2m" in the Youtube Views column of a battle with 1234567 views
- **THEN** a tooltip shows "1,234,567"

#### Scenario: No recorded views
- **WHEN** an admin hovers the views of a battle with no recorded views
- **THEN** the tooltip shows "0"
