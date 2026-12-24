-- Feedback a user takes back (openspec change own-feedback-history). Its own
-- migration: a new enum value cannot be used in the transaction that adds it.

alter type public.feedback_status add value if not exists 'withdrawn';
