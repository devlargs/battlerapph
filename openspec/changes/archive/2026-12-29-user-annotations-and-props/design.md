# Design

## Context

`web_user_feedback` (security definer) decides which feedback is public. Annotations are public rows, but their line's text is not readable by clients. User pages are server-rendered without a session and `no-store`. Battle votes set the pattern for private vote tables.

## Goals / Non-Goals

**Goals:** one rule for what the public may see, shared by the lists, the votes and the props.

**Non-Goals:** the mobile app; a stored props counter.

## Decisions

- **Props are net: likes minus dislikes.** That is what "like Reddit's karma" means; counting likes only would make a dislike do nothing. Self-votes are refused, or props would be free.
- **Props cover exactly what the public can see.** Counting private feedback would reveal that it exists. Annotations are always listed: their author's name is already on them on battle pages, so the feedback switch does not cover them.
- **One table, `contribution_votes`, with two nullable foreign keys** (exactly one set) instead of a type and an id, so deleting an annotation, a feedback or an account removes votes by cascade. Clients have no access to it; two security definer functions read and write.
- **One view, `public_contributions`** (id, author), holds the visibility rule. Clients cannot read it; the functions do. The alternative, repeating the hidden-line rule in each function, would drift.
- **Ids alone identify a contribution.** `ann_` and `fdb_` ids never collide, so `web_contribution_votes(p_ids)` and `set_contribution_vote(p_id, p_value)` take no type.
- **Props are computed on read.** A user has at most 500 annotations, and the votes are indexed by contribution. A counter would need triggers on votes, sharing, withdrawing and hidden lines.
- **Counts load in the browser**, as battle votes do: the server has no session, so it could not mark the visitor's own vote. Props are in the server HTML and are read again after a vote is saved.
- **Two lists on one page** with separate address settings (`page` for feedback, so old links keep working, and `annotations`). They stand side by side on wide screens, so neither is buried under the other.
- **In watch mode, signing in closes the annotation panel first**: the panel is drawn above every dialog.

## Risks / Trade-offs

- [Fake accounts can farm props] → one vote per account, as with battle votes; nothing is ranked by props.
- [Dislikes can be unpleasant] → counts are anonymous, but the total can be negative.
- [The website calls functions the old database lacks] → apply the migration first. It only adds a field to `web_user_feedback`, so the live website keeps working.

## Migration Plan

Apply the migration, then deploy the website. To roll back, deploy the old website; the table and functions can stay.
