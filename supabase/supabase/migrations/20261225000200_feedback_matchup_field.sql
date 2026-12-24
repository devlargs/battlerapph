-- Battle lineup corrections from the battle page (openspec change
-- battle-matchup-correction). Its own migration: a new enum value cannot be
-- used in the transaction that adds it.

alter type public.feedback_field add value if not exists 'matchup';
