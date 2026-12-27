# Proposal

## Why

An event's lineup often has emcees who are not in the database yet. In the "Add
multiple" window their names show as "not matched", and the superadmin has to
leave for the Emcees page, create them there and come back. An alias is all an
emcee needs, and the window already has it.

## What Changes

- Each pasted name that matches no emcee gets an **Add Emcee** button with its
  error. One click creates the emcee at once, with the pasted name as the alias,
  and every battle in the list with that name is matched.
- A name that fits several emcees says so and gets no button: the emcee exists,
  so adding would only make another duplicate.

An emcee added by mistake is deleted by hand on the Emcees page; there is no undo
here and closing the window does not remove it.

Out of scope: adding emcees from the single battle form, editing the name before
adding it, and adding all missing emcees with one click.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `battle-management`: unmatched names in a pasted lineup can be added as emcees.

## Impact

- `apps/admin`: the "Add multiple" window and its lineup matching, the emcee save
  hook (a new emcee joins the cached directory right away), tests and changelog.
- No migration, dependency or environment variable: admins can already create
  emcees with only an alias.
