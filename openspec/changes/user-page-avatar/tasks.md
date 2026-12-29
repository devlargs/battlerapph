## 1. Data

- [ ] 1.1 Add a migration that replaces `public.web_user_feedback` to also return `image`, `firstName` and `lastName`
- [ ] 1.2 Add a migration check that the function returns those fields and still omits email and role
- [ ] 1.3 Add `image`, `firstName`, `lastName` to `UserFeedback` in `packages/data`

## 2. Web

- [ ] 2.1 Show a large `UserAvatar` beside the username in the `UserPage` header, with initials from the names or the username
- [ ] 2.2 Add a test for the avatar on the user page

## 3. Ship

- [ ] 3.1 Apply the migration to the remote Supabase project
- [ ] 3.2 Note the change in the web and supabase changelogs
- [ ] 3.3 Run `npm run test` and `npm run typecheck`
