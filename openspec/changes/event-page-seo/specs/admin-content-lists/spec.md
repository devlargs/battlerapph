# Spec Delta

## MODIFIED Requirements

### Requirement: Picture input
Picture fields SHALL accept a link (default), a browsed file or a pasted image. Browsed and pasted pictures SHALL be uploaded at once, converted to webp (GIFs kept) with the longest side at most 2000 px; a link SHALL be downloaded when the form is saved. An uploaded file's name SHALL start with the slug of the record's name (an emcee's or founder's alias) as it stands in the form and SHALL carry the picture's width and height. While the name is empty, browsing or pasting a picture SHALL upload nothing and ask for the name first.

#### Scenario: Link from a site that blocks downloads
- **WHEN** an admin saves with a picture link the browser cannot download
- **THEN** the save stops with a message to save the picture and use "Browse File" instead

#### Scenario: Pasted poster
- **WHEN** an admin types "Unibersikulo 9" as the event's name and pastes a 452 by 679 poster
- **THEN** the stored file's name starts with `unibersikulo-9-` and contains `--w=452--h=679`

#### Scenario: No name yet
- **WHEN** an admin pastes a picture into a new event that has no name
- **THEN** nothing is uploaded and a message asks for the name first
