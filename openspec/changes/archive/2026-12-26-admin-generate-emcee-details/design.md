# Design

## Context

Generate Verse set the pattern: a Vite plugin with `apply: 'serve'` runs a
local program, the browser saves through the signed-in session, and the button
sits behind `import.meta.env.DEV` and the superadmin role.

## Decisions

- **The `claude` CLI, not the API or an SDK.** It uses the signed-in
  subscription and adds no dependency or key. The plugin removes
  `ANTHROPIC_API_KEY` and similar variables from the child's environment, since
  they would silently bill an API account instead.
- **Web tools only.** `--restricted --tools WebSearch,WebFetch
  --strict-mcp-config` in an empty temp folder: web pages are untrusted, and
  the run can touch neither files, a shell nor connected accounts. The prompt
  goes through stdin and no shell is used.
- **`--json-schema` output.** Each detail is `{ value, confidence, source }`.
- **The browser decides what is saved.** `src/lib/generatedEmcee.ts` (pure)
  applies the 95% limit, the source rule, length limits and the profile-link
  check, then keeps blank fields of a freshly read emcee. The model's
  confidence is its own estimate, so the source and link rules back it up.
- **Recent battles go into the prompt.** Aliases like "Lucas" are too common to
  search for without them.
- **"N/A" counts as blank.** It is what the import stored for an unknown name.
- **One at a time**, in a small in-memory store. A reload drops what is
  waiting; a run takes well under a few minutes, so a stored queue is not worth
  it. The endpoint answers 409 to a second tab.

## Risks

- The model can be sure and wrong. The message names each filled field so it can be checked,
  and nothing entered by an admin is replaced.
- On Windows only the native `claude.exe` can be started without a shell; the
  README says so.
