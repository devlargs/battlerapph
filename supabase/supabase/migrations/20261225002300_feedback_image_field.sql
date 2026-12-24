-- Emcee avatar suggestions from the website (openspec change
-- emcee-suggest-avatar). Its own migration: a new enum value cannot be used in
-- the transaction that adds it.

alter type public.feedback_field add value if not exists 'image';
