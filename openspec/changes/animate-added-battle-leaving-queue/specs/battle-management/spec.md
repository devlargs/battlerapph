## ADDED Requirements

### Requirement: Created battles leave the list visibly
While the "Add multiple" window creates battles, each battle that is saved SHALL be marked "Created" in its row and SHALL then leave the list with an animation that closes its space gradually. The leaving SHALL NOT delay the creation of the next battle. The window SHALL NOT close or accept another save until every created battle has left the list. When the device asks for reduced motion, the row SHALL fade without moving.

#### Scenario: Battle is saved
- **WHEN** one of several battles is saved
- **THEN** its row shows "Created", slides out and fades, and the rows below move up smoothly

#### Scenario: Some battles are refused
- **WHEN** some battles are saved and one is refused
- **THEN** the saved ones leave the list with the animation, the refused one stays without the "Created" mark, and only then can the list be saved again

#### Scenario: Reduced motion
- **WHEN** a battle is saved on a device set to reduce motion
- **THEN** its row shows "Created" and fades without sliding, and is then removed
