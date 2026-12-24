# Design

## Context

See proposal.md for motivation. On 2026-12-25 there are 14 tournaments, all FlipTop's Isabuhay, 13 with a champion. Their pictures have no size in their address; 13 are 632 to 1280 px wide, and Isabuhay 2026's is 272 × 151.

## Goals / Non-Goals

**Goals:** one source of truth for "complete"; champions readable without scripts.

**Non-Goals:** a separate champions page, changing how years filter.

## Decisions

- **The bracket decides, the flag follows.** A trigger sets `is_complete` when the final gets a winner and clears it when that winner is removed; saving a tournament whose final has a winner keeps it on. Admin, website and correction form then all read the same value. Alternative: work it out in each `web_*` function, which leaves the admin console disagreeing.
- **The flag can still be on without a champion**, for an old tournament whose final is not in the archive.
- **Descriptions look at the champion only**, never at the flag.
- **Runner-up is the losing side of the final**, returned by `web_tournaments` next to the champion.
- **Shared picture: the newest tournament whose picture is at least 600 × 315**, the smallest size link previews show large. Isabuhay 2026's picture is under Facebook's 200 px minimum and would be dropped, so Isabuhay 2025's is used until a larger one is uploaded. Without any, the site image stays.
- **Sizes go in the address** (`?--w=900--h=444`), as event pictures do; new uploads already carry them.
- **Title from series names**, a tournament's name without its year, with the league in front when all share one. When it would pass 65 characters it falls back to the league, then to "Battle Rap".
- **Hidden results** use the existing `result-line` class before scripts run and "Hidden" after, as cards do.

## Risks / Trade-offs

- [The table pushes cards down on phones] → Rows are compact, and it is what most visitors search for.
- [An admin cannot untick Complete while the final has a winner] → The switch's help text says so.

## Migration Plan

Apply the migration, then deploy the website. Rollback is reverting the website; the extra field is harmless.
