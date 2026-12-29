-- New accounts share the feedback they send (openspec change
-- share-feedback-by-default). Existing rows keep their value: what those users
-- sent was sent while it was private, so they turn sharing on themselves.
alter table public.profiles
  alter column show_feedback set default true;
