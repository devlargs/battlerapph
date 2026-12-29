## 1. Data

- [x] 1.1 Add a migration that replaces `public.web_user_feedback` to also return `image`, `firstName` and `lastName`
- [x] 1.2 Add a migration check that the function returns those fields and still omits email and role
- [x] 1.3 Add `image`, `firstName`, `lastName` to `UserFeedback` in `packages/data`

## 2. Web

- [x] 2.1 Show a large `UserAvatar` beside the username in the `UserPage` header, with initials from the names or the username
- [x] 2.2 Add a test for the avatar on the user page

## 3. Ship

- [x] 3.1 Apply the migration to the remote Supabase project
- [x] 3.2 Note the change in the web and supabase changelogs
- [x] 3.3 Run `npm run test` and `npm run typecheck`
