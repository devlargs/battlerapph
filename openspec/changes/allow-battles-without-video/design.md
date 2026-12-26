# Design

## Context

`save_battle` raises `battle_youtube_required` when the merged links are empty.
All 1,451 live battles have a link (checked 2026-12-26). The website already
treats the video as optional in its types, thumbnails, facts, structured data
and sitemap, but says "0 views" and "Watch the battle".

## Goals / Non-Goals

**Goals:** record a decided battle before its video is out; never look broken
on the website; adding the link later is a normal update.

**Non-Goals:** release dates, reminders, finding the video automatically.

## Decisions

### 1. No stored flag
A battle has no video yet exactly when it has no links. A stored flag could
disagree with the links. *Alternative:* a `no_video_yet` column; rejected, as
no battle is missing its links for another reason.

### 2. The save says it on purpose
`save_battle` accepts empty links when `p_battle.no_video_yet` is true, or when
an update sends no links and the battle already has none (so renaming it works).
Any other empty save still fails. The key is only read, never stored.

### 3. Removing a video clears what came from it
When a saved battle ends up without links, views, likes and the counted date
are reset. The console also clears the picture, which was the video's
thumbnail, and deletes the file. Publish time, length and the HD flag are
already cleared by the existing trigger.

### 4. Form
The switch sits right above the link field and hides it. Links typed before
are kept until saving, so switching it off again brings them back.

### 5. Website wording
Where a list knows the video id, a battle without one says "No video yet" in
place of the count. The year page and "More from <emcee>" get no id from the
database, so they leave out a count of 0 instead of changing two functions.

## Risks / Trade-offs

- [The migration is applied before the console is deployed] → safe: the old
  console never sends the key and still requires a link.
- [A video-less battle is forgotten] → the console marks it in the list.
