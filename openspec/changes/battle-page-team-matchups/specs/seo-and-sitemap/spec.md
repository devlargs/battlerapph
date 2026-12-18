## MODIFIED Requirements

### Requirement: Battle description match-up
A battle's description SHALL add the emcees' match-up ("A vs B") after the battle name only when the battle has exactly two emcees and the battle name does not already name those two emcees, compared without regard to order or letter case.

#### Scenario: Name lists emcees in another order
- **WHEN** the battle "Plazma vs Hallucinate" has emcees Hallucinate and Plazma
- **THEN** its description reads "…for Plazma vs Hallucinate at …" with no match-up in brackets

#### Scenario: Name differs from the emcees
- **WHEN** the battle "Title Match" has emcees Plazma and Hallucinate
- **THEN** its description includes "(Plazma vs Hallucinate)"

#### Scenario: Team battle
- **WHEN** the 2 vs 2 battle "Loonie/Abra vs Tipsy D/Third D" is described
- **THEN** its description has no match-up in brackets
