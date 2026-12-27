-- Community votes on a battle (openspec change battle-community-votes).
-- No foreign key to battle_emcees: save_battle replaces those rows on every
-- admin save, and a cascade would erase the battle's votes with them.
create table public.battle_votes (
  battle_id text not null references public.battles (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  emcee_id text not null references public.emcees (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (battle_id, user_id)
);
create index battle_votes_user_idx on public.battle_votes (user_id);
create index battle_votes_emcee_idx on public.battle_votes (emcee_id);

create trigger battle_votes_touch before update on public.battle_votes
  for each row execute function public.touch_updated_at();

-- Only the two functions below reach the table, so nobody can list voters.
alter table public.battle_votes enable row level security;
revoke all on public.battle_votes from anon, authenticated;

create function public.web_battle_votes(p_battle text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with tally as (
    select be.emcee_id,
      count(v.user_id) as votes,
      coalesce(bool_or(v.user_id = auth.uid()), false) as is_mine
    from public.battle_emcees be
    left join public.battle_votes v
      on v.battle_id = be.battle_id and v.emcee_id = be.emcee_id
    where be.battle_id = p_battle
    group by be.emcee_id
  )
  select jsonb_build_object(
    'counts', coalesce(jsonb_object_agg(emcee_id, votes), '{}'::jsonb),
    'total', coalesce(sum(votes), 0),
    'mine', max(emcee_id) filter (where is_mine)
  )
  from tally
$$;

revoke execute on function public.web_battle_votes(text) from public;
grant execute on function public.web_battle_votes(text) to anon, authenticated, service_role;

-- Stores, changes or (with a null emcee) takes back the caller's vote.
create function public.set_battle_vote(p_battle text, p_emcee text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'battle_vote_signed_out' using errcode = '42501';
  end if;

  if p_emcee is null then
    delete from public.battle_votes where battle_id = p_battle and user_id = v_uid;
    return public.web_battle_votes(p_battle);
  end if;

  if (select count(*) <> 2 or not coalesce(bool_or(be.emcee_id = p_emcee), false)
      from public.battle_emcees be where be.battle_id = p_battle) then
    raise exception 'battle_vote_not_allowed' using errcode = '22023';
  end if;

  insert into public.battle_votes (battle_id, user_id, emcee_id)
  values (p_battle, v_uid, p_emcee)
  on conflict (battle_id, user_id) do update set emcee_id = excluded.emcee_id
  where public.battle_votes.emcee_id <> excluded.emcee_id;

  return public.web_battle_votes(p_battle);
end;
$$;

revoke execute on function public.set_battle_vote(text, text) from public, anon;
grant execute on function public.set_battle_vote(text, text) to authenticated, service_role;
