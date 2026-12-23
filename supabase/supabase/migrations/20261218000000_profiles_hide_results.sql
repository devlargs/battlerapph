-- Spoiler mode: a signed-in user's "Hide results" choice is stored on their
-- profile so it follows them to every device. The existing own-row update
-- policy and profiles_guard_update already let the owner change it and block
-- everyone else; no new policy is needed.

alter table public.profiles
  add column if not exists hide_results boolean not null default false;
