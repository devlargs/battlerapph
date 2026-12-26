# Spec Delta

## MODIFIED Requirements

### Requirement: YouTube URLs
For a video id, the helpers SHALL build the watch URL `https://www.youtube.com/watch?v=<id>` and the thumbnail URL `https://i.ytimg.com/vi/<id>/hqdefault.jpg`. Every thumbnail size SHALL use the `i.ytimg.com` host, which receives no YouTube account cookies. A missing id SHALL give no thumbnail.

#### Scenario: Thumbnail
- **WHEN** the thumbnail is requested for `dQw4w9WgXcQ`
- **THEN** the result is `https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg`
