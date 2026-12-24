-- Battle facts corrections from the battle page (openspec change
-- battle-facts-correction). Its own migration: a new enum value cannot be
-- used in the transaction that adds it.

alter type public.feedback_field add value if not exists 'facts';
