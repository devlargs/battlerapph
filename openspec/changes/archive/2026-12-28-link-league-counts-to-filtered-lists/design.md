# Design

## Context

`web_search_events`, `web_search_battles` and `web_tournaments` already accept a league. `web_search_emcees` does not. `/battles` declares `league` in its search settings but discards it.

## Decisions

- **Add `p_league_id` to `web_search_emcees`** instead of a new function, so ranking, paging and totals stay in one place. The old signature is dropped first, because a second overload would make shorter calls ambiguous. The parameter is optional and last, so the live site and the mobile app keep working before they are updated.
- **Emcees count through main battles** (`part_of is null`), as `web_league_detail` does, so totals match.
- **The address carries the league id**, as `/events?league=` does today.
- **Year and letter pages drop the league**, as `/events?year=` does, so each year and letter keeps one address. Picking a league on a letter page returns to the whole list.
- **One dropdown component** shared by the events, battles and emcees lists.

## Risks

- Dropping and creating the function leaves no gap: both run in one transaction.
