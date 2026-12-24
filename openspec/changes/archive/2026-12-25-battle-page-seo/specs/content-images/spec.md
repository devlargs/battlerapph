# content-images Delta

## MODIFIED Requirements

### Requirement: Card thumbnail size
Battle cards and lists SHALL use YouTube's 320×180 `mqdefault.jpg` thumbnail; the home featured battle SHALL keep `hqdefault.jpg`. Share images SHALL use `maxresdefault.jpg` (1280×720) when the video is known to have it and `hqdefault.jpg` otherwise; structured data SHALL list every size known to exist.

#### Scenario: Battles list
- **WHEN** `/battles` renders a battle with a YouTube video
- **THEN** its thumbnail address ends in `/mqdefault.jpg`
