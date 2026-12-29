# catalog-management Specification

## Purpose
Defines how admins manage the supporting records: leagues, locations, founders, reppins and techniques.

## Requirements

### Requirement: Leagues
The Leagues page SHALL search by name, filter by completeness, and edit name (required), about, Facebook, Twitter, Instagram, website and picture links (each must be a valid URL, else "Invalid URL"), ordered founders, and a Complete switch.

#### Scenario: Invalid website
- **WHEN** an admin enters a website that is not a URL
- **THEN** the form shows "Invalid URL" and does not save

### Requirement: Locations
The Locations page SHALL search by name, filter by completeness, show a map preview, and edit name, address, map embed address (a pasted map embed snippet is reduced to its whole address, even when the address holds an apostrophe), Google Maps link, phone, email, province (required), picture and Complete. The region SHALL be set from the province. A map embed address that is not a Google Maps embed SHALL be refused, and so SHALL an embed address whose map description is cut short or malformed, and so SHALL a Google Maps link that is not a Google Maps address. Both MAY be empty.

#### Scenario: Pasting a map snippet
- **WHEN** an admin pastes a full map embed snippet into the map embed field
- **THEN** only its address is kept

#### Scenario: Pasting a snippet for a name with an apostrophe
- **WHEN** an admin pastes the snippet Google gives for "Yam's Pool", whose address holds `Yam's`
- **THEN** the whole address is kept, not the part before the apostrophe

#### Scenario: Cut-off embed address
- **WHEN** an admin enters an embed address that was cut off part-way through its map description
- **THEN** the form says the embed address is incomplete and asks for the full snippet again, and does not save

#### Scenario: Share link as an embed
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the map embed address
- **THEN** the form explains that a share link belongs in the Google Maps link field and does not save

#### Scenario: Share link
- **WHEN** an admin enters `https://maps.app.goo.gl/…` as the Google Maps link
- **THEN** it is saved and the venue page's "Open in Google Maps" uses it

### Requirement: Founders
The Founders page SHALL search by alias, sort by alias, first or last name, and edit alias (required), names, picture, Facebook, Instagram, Twitter and website links, and an optional emcee the founder is. The list SHALL show the linked emcee. An emcee SHALL be linked to at most one founder. Deleting a linked emcee SHALL keep the founder, without a link.

#### Scenario: New founder
- **WHEN** an admin saves a founder with an alias
- **THEN** the founder appears in the list

#### Scenario: Linking an emcee
- **WHEN** an admin picks an emcee in the founder form and saves
- **THEN** the founder's row shows that emcee

#### Scenario: Removing the link
- **WHEN** an admin clears the emcee in the founder form and saves
- **THEN** the founder is no longer linked to an emcee

#### Scenario: Emcee already linked
- **WHEN** an admin picks an emcee who is linked to another founder and saves
- **THEN** nothing is saved and a message says the emcee is already linked to another founder

### Requirement: Reppins and techniques
The Reppin page SHALL edit a required name and a picture; the Techniques page SHALL edit a required name. Both SHALL search and sort by name.

#### Scenario: Technique without a name
- **WHEN** an admin saves a technique with no name
- **THEN** the form does not save

### Requirement: Emcee and league links
Saving an emcee's reppins and techniques, or a league's founders, SHALL replace the whole list in the given order in one step.

#### Scenario: Reordering founders
- **WHEN** an admin reorders a league's founders and saves
- **THEN** the founders are stored in the new order

### Requirement: Locations without a Google map
The location form SHALL mark the map embed address and the Google Maps link as optional, and SHALL store either one as empty when "N/A" (in any letter case) is entered. Phone and email SHALL start as "N/A" when the location has none recorded, including on a new location.

#### Scenario: Venue that is not on Google Maps
- **WHEN** an admin creates a location with a name, address and province and leaves both map fields empty
- **THEN** the location is saved with no map, and its phone and email are "N/A"

#### Scenario: N/A as the map
- **WHEN** an admin enters "N/A" in a map field and saves
- **THEN** the location is saved with that map field empty

### Requirement: Province search in the location form
The Province field of the location form SHALL narrow its list as the admin types to provinces whose name contains the text, ignoring case, and SHALL say so when none does. Enter SHALL pick the first match. Text that was not picked from the list SHALL NOT be saved as the province, and the form SHALL NOT save without a province.

#### Scenario: Finding a province
- **WHEN** an admin types "manila" in the Province field and presses Enter
- **THEN** Metro Manila is selected

#### Scenario: No match
- **WHEN** an admin types text that no province contains
- **THEN** the list says that no province was found

#### Scenario: Saving without picking
- **WHEN** an admin types text that matches no province and submits the form
- **THEN** the form asks for a province and does not save
