# Proposal

## Why

A user's page lists only the feedback they sent, so someone who mostly explains lines looks inactive. Visitors also have no way to say that an annotation or a correction is good, and a user has nothing to show for good ones.

## What Changes

- A user's page also lists the annotations they wrote, each with its battle, its line and its own pages.
- Signed-in visitors can like or dislike other people's annotations (on the user page and in watch mode) and feedback (on the user page).
- A user's page shows their **props**: likes minus dislikes over the annotations and feedback the page lists, like Reddit's karma.
- The privacy policy and the privacy setting say that annotations are listed on the user page and that votes are counted without names.

Out of scope: props in the mobile app or next to usernames elsewhere, ranking users by props, sorting annotations by likes, notifications.

## Capabilities

### New Capabilities

- `contribution-votes`: who may like or dislike an annotation or a feedback item, what is public about it, and how props are counted.

### Modified Capabilities

- `user-pages`: the page also shows annotations and props; what a private page still shows.
- `line-annotations`: watch mode shows likes and dislikes on each annotation.
- `legal-pages`: the privacy policy covers annotations on the user page and votes.

## Impact

- `supabase`: one migration (a votes table, a view of the contributions the public may see, three functions, and `props` in `web_user_feedback`).
- `packages/data`: queries, query options and types.
- `apps/web`: user page, watch mode annotation panel, privacy text.
- `tools`: a new migration check; the user pages check.
