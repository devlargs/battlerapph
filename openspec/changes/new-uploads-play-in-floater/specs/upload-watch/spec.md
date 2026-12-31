## MODIFIED Requirements

### Requirement: New Uploads page
The admin console SHALL have a New Uploads page that lists, newest published first, the kept uploads that are not dismissed and are not used by any battle. Each row shows the thumbnail, title, channel, publish date and when it was found. A plain click on the title SHALL play the upload in the console's floating video window without leaving the page; playing another upload SHALL replace the video. The title SHALL still link to the video on YouTube, so a middle-click or a click with a modifier key opens YouTube instead. The nav item SHALL show how many are listed.

#### Scenario: Missed battle listed
- **WHEN** "FlipTop - CripLi vs Sayadd" was found and no battle uses its video
- **THEN** it is listed on New Uploads and counted in the nav item

#### Scenario: Nothing waiting
- **WHEN** every kept upload is already a battle or dismissed
- **THEN** the page says there are no new uploads and the nav item shows no count

#### Scenario: Title plays in the floating window
- **WHEN** an admin clicks the title of an upload on New Uploads
- **THEN** the upload plays in the floating video window, titled with the upload's title, and the admin stays on New Uploads

#### Scenario: Modified click opens YouTube
- **WHEN** an admin Ctrl-clicks or middle-clicks an upload's title
- **THEN** the browser follows the YouTube link and the floating window does not open
