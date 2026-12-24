## Context

`submit` stores emcee feedback as a field plus text. The `images` bucket is public and admin-write only, and that rule stays. The admin already re-encodes and names pictures through `lib/images.ts`.

## Decisions

- **Pictures travel through `submit`, not a client upload.** The body carries `picture` (base64) instead of `content`. The rate limit and reCAPTCHA therefore run before anything is stored, clients need no upload right, and an abandoned form leaves no file behind.
- **Private bucket `suggestions`.** An unreviewed picture must not be public on our address. The function stores it at `emcee/<uuid>.<ext>` and saves that path as the feedback's content. Admins can read every file; a sender can read a file only while a feedback item of theirs names it. The path holds no user id, so feedback stays anonymous after an account is deleted.
- **Type comes from the bytes.** The function reads the file signature (webp, jpeg, png) and ignores any claimed type. At most 2 MiB.
- **The browser shrinks first.** Longest side 1200 px, webp, or jpeg where the browser cannot write webp. This also drops camera metadata such as location.
- **Links.** `https://` only, because the site's security policy loads no other pictures. The form sends a link only after its preview loads. The function does not download links, so it cannot be used to reach other addresses.
- **All three ways are visible at once.** Two buttons and a link field, no mode switch. Ctrl+V / ⌘V works anywhere in the open form; the Paste button covers phones.
- **Approval reuses `saveEmcee`.** A stored picture is downloaded and uploaded to `images` like a browsed file. The suggestion's file stays, so the sender's history still shows it.

## Risks / Trade-offs

- Some sites block the admin's download of a link → the review then offers to upload a saved copy.
- Suggested files add up → they are small, limited to 10 an hour per user, and removed when the feedback is deleted.
