## Why

"Suggest an edit" on an emcee's page covers names, bio and social links, but not the picture. Many emcees have no picture or an old one, and fans have no way to send a better one.

## What Changes

- "Suggest an edit" gets an **Avatar** detail. A fan adds a picture by browsing for a file, pasting one from the clipboard, or pasting a picture link, and sees it next to the current one before sending.
- A browsed or pasted picture is shrunk in the browser and sent with the suggestion. It is kept in a new private bucket, visible only to its sender and admins, until an admin approves it.
- A link is sent as a link and must be a `https://` address that opens a picture.
- In the admin, an avatar suggestion shows the current and suggested pictures side by side. Approving stores the picture as the emcee's picture. When a linked site blocks the download, the admin can upload a saved copy instead.
- "Your feedback" in settings shows the suggested picture.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the edit form offers the avatar and its own checks.
- `feedback-and-contact`: emcee feedback may carry a picture; reviewing and listing show it.
- `image-storage`: a private bucket for suggested pictures.

## Impact

- `supabase`: feedback field `image`, private bucket `suggestions` with read rules, `submit` accepts `picture`.
- `packages/data`: the `image` field, picture sending, `suggestedPictureUrl`.
- `apps/web`: the form, a picture-preparing service, the settings history.
- `apps/admin`: the avatar review.
- No new dependency or environment variable.
