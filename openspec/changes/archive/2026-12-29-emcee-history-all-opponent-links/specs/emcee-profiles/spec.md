# Spec Delta

## MODIFIED Requirements

### Requirement: Battle history opponents
Each row in the emcee's battle history SHALL name the emcee's opponents as "vs" followed by their aliases, joined with " & " for two and with commas and a final " & " for more. In a one-on-one battle the opponent is the other emcee. In a 1v1v1 (three-way) battle and in a Royal Rumble the opponents are every other emcee. In a team battle with a recorded result, the opponents are the emcees on the other side of the result: everyone who did not win when the emcee won, and the winners when the emcee lost. A team battle with no recorded result SHALL show the battle's name with no "vs", because its sides are not known. When a battle that is not a promo has no recorded result, the row's picture SHALL be the battle's YouTube thumbnail, or an empty placeholder when the battle has no YouTube video. The row's details SHALL link to the profile of every opponent it names, in the battle's emcee order.

#### Scenario: Won dos por dos
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** Sinio's row reads "vs Pricetagg & Kris Delano" (in the battle's emcee order)

#### Scenario: Lost dos por dos
- **WHEN** Sinio and a partner lose a 2v2 to M Zhayt and Shernan
- **THEN** Sinio's row reads "vs M Zhayt & Shernan" and does not name his partner

#### Scenario: Team battle without a result
- **WHEN** a listed 2v2 has no recorded winner
- **THEN** the row shows the battle's name and no "vs"

#### Scenario: Row picture is the video thumbnail
- **WHEN** a listed battle that is not a promo has no recorded result and has a YouTube video
- **THEN** the row's picture is that video's thumbnail, not an emcee's photo

#### Scenario: Battle without a video
- **WHEN** a listed battle that is not a promo has no recorded result and no YouTube video
- **THEN** the row shows an empty placeholder where the thumbnail would be

#### Scenario: One-on-one
- **WHEN** a listed battle has exactly two emcees
- **THEN** the row reads "vs" and the other emcee, and its details link to that emcee's profile whether or not the battle has a result

#### Scenario: Three-way battle
- **WHEN** an emcee is listed in a 1v1v1 battle against Emcee B and Emcee C
- **THEN** the row reads "vs Emcee B & Emcee C" whether or not the battle has a result


#### Scenario: Royal Rumble links
- **WHEN** an emcee is listed in a Royal Rumble against Lhipkram, M Zhayt, Pistolero and Romano
- **THEN** the row's details link to each of those four profiles

#### Scenario: Dos por dos links
- **WHEN** Sinio and a partner win a 2v2 against Pricetagg and Kris Delano
- **THEN** the row's details link to Pricetagg's and Kris Delano's profiles and not to the partner's
