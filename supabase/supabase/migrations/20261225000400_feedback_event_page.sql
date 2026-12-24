-- Event corrections from the event page (openspec change
-- event-facts-correction). Its own migration: a new enum value cannot be
-- used in the transaction that adds it.

alter type public.feedback_page add value if not exists 'event';
