## Why

An emcee's battle history can miss a battle, list one the emcee was not in, or show the wrong result, opponent, event or date. "Suggest an edit" on the profile covers only the emcee's details, so a fan who spots a mistake in the history can only use the contact form. Battle, event, tournament and venue pages already take corrections.

## What Changes

- A "Suggest a correction" button in the head of the "Battle history" section opens the existing correction form. The fan picks "A missing battle", one of the emcee's listed battles, or "Something else", sees what is listed now for it, and describes the fix in free text (up to 1,000 characters).
- Anyone can open the form and write; sending needs a signed-in account and a passing reCAPTCHA check, like the other corrections.
- It is stored as `emcee` feedback with the field `facts`; the content starts with the picked battle (`vs Sinio · Ahon 4 · Nov 09, 2013: …`).
- The admin shows it as the emcee's current battle history next to the suggestion. Approving only marks it approved: the fix is made in the battle or event form.
- "Your feedback" in settings labels it "Emcee · Battle history" and links to the emcee.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `emcee-profiles`: the battle history offers "Suggest a correction".
- `feedback-and-contact`: emcee feedback may name the field `facts`; reviewing or accepting it never changes the emcee or a battle.

## Impact

- `supabase`: no migration (`emcee` and `facts` already exist in their enums, and `web_my_feedback` already resolves emcee targets); a migration check covers the stored item and its target; `submit` accepts `facts` for emcee (redeploy the function).
- `packages/data`: `FactsCorrectionPage` gains `emcee`.
- `apps/web`: button and dialog on the emcee page, `lib/battle-history-choices.ts`, wording options on the shared dialog, settings copy, docs and changelog.
- `apps/admin`: review, accept and history summary for the new kind.
