# Design

## Context

Measured on 2026-12-29 in Chrome, from a page with the site's `Document-Isolation-Policy`:

| Network | Finding |
| --- | --- |
| Facebook | Of 110 stored links about 60 show cover and posts, about 29 only a 132px card (picture, name, followers, Follow), 22 an empty transparent frame. Other parameters, widths and the profile's numeric id give the same card |
| YouTube | `@handle` and custom names embed as "This video is unavailable"; the uploads list of the same channel's id plays |
| X | `syndication.twitter.com` answers 429 to the browser's first request, seconds after its limit resets |

## Goals / Non-Goals

**Goals:** nothing of ours competes with what the network shows; YouTube links stay on the page.

**Non-Goals:** reading or copying posts from X or Facebook on a server; changing the Spotify or Instagram windows.

## Decisions

- **The note sits behind the frame in its top 128px.** The page cannot read the frame, so it cannot know the frame is empty. Facebook's shortest card is 130px and opaque, so it always covers the note. Dropping the note altogether was rejected: 22 profiles would open a blank window.
- **White background for Facebook only,** once loaded. Its card is white; Spotify's is dark and stays as it is.
- **Store the channel address rather than resolve on click.** Resolving needs a server call per click and an API key. The channel id is permanent, unlike a handle. The id is read from the channel page's canonical link, because the YouTube API cannot look up custom names.
- **Skip channels that cannot be shown:** an address that no longer exists, or a channel with no public videos, keeps its stored address and is listed by the script.
- **No X window.** A window that only says "Rate limit exceeded" is worse than the new tab.

## Risks / Trade-offs

- A handle link added later opens a new tab until the script runs again.
- YouTube may change its page markup → the script then resolves nothing and changes nothing.
