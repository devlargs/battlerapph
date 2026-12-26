# Spec Delta

## ADDED Requirements

### Requirement: Uniform list toolbar
All controls in the toolbar above an admin list (filters, "Advanced filters", "Clear Filters", rows per page, search, "Columns" and the add buttons) SHALL have the same height and be vertically centred on one line, including while a control shows a count. When the window is too narrow for one line, the controls SHALL wrap instead of overflowing the page.

#### Scenario: Battles toolbar with a hidden column
- **WHEN** a superadmin opens the Battles page with one column hidden
- **THEN** "Columns" with its count is as high as the search box, "Advanced filters", "Add multiple" and "Add", and lines up with them

#### Scenario: Clearing filters is available
- **WHEN** an admin turns on a filter and "Clear Filters" appears
- **THEN** it is as high as the controls next to it
