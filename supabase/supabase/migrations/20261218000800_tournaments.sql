-- Tournaments: single-elimination brackets (FlipTop's Isabuhay and the like)
-- whose battles are spread over many events. A tournament fixes its format
-- (1v1 or 2v2) and size (4, 8, 16 or 32 entrants) when created, and every
-- match of the bracket is created with it. Only opening-round sides are
-- stored (tournament_entrants); a later side is always the winner of the
-- match that feeds it, so the bracket cannot drift. Each match can point at
-- the battle that settled it and record the winning side. All match writes go
-- through set_tournament_match, which enforces the rules; a match cannot change
-- while the match it feeds already has a battle or a winner.

create table if not exists public.tournaments (
  id text primary key default public.prefixed_id('trn'),
  name text not null,
  slug text unique,
  league_id text not null references public.leagues (id) on delete restrict,
  type public.battle_type not null default 'ONE_VS_ONE' check (type in ('ONE_VS_ONE', 'TWO_VS_TWO')),
  size smallint not null default 16 check (size in (4, 8, 16, 32)),
  image text,
  image_source text,
  is_complete boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists tournaments_name_key on public.tournaments (lower(name));
create index if not exists tournaments_league_idx on public.tournaments (league_id);

create table if not exists public.tournament_matches (
  tournament_id text not null references public.tournaments (id) on delete cascade,
  round smallint not null check (round >= 1),
  position smallint not null check (position >= 1),
  battle_id text unique references public.battles (id) on delete set null,
  winner_side smallint check (winner_side in (1, 2)),
  updated_at timestamptz not null default now(),
  primary key (tournament_id, round, position)
);

create table if not exists public.tournament_entrants (
  tournament_id text not null references public.tournaments (id) on delete cascade,
  emcee_id text not null references public.emcees (id) on delete restrict,
  position smallint not null check (position >= 1),
  side smallint not null check (side in (1, 2)),
  slot smallint not null default 0,
  primary key (tournament_id, emcee_id)
);
create index if not exists tournament_entrants_match_idx on public.tournament_entrants (tournament_id, position, side);
create index if not exists tournament_entrants_emcee_idx on public.tournament_entrants (emcee_id);

-- Tournament rules -----------------------------------------------------------------

create or replace function public.tournaments_check()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.name := trim(coalesce(new.name, ''));
  if new.name = '' then
    raise exception 'tournament_name_required: a tournament needs a name';
  end if;
  if exists (
    select 1 from public.tournaments t where lower(t.name) = lower(new.name) and t.id <> new.id
  ) then
    raise exception 'tournament_name_taken: another tournament already has this name';
  end if;
  if tg_op = 'UPDATE' and (new.type is distinct from old.type or new.size is distinct from old.size) then
    raise exception 'tournament_fixed: format and bracket size cannot change after a tournament is created';
  end if;
  return new;
end;
$$;

drop trigger if exists tournaments_check on public.tournaments;
create trigger tournaments_check before insert or update on public.tournaments
  for each row execute function public.tournaments_check();

drop trigger if exists tournaments_audit on public.tournaments;
create trigger tournaments_audit before insert or update on public.tournaments
  for each row execute function public.stamp_audit();

drop trigger if exists tournaments_slug on public.tournaments;
create trigger tournaments_slug before insert or update on public.tournaments
  for each row execute function public.sync_slug('name');

-- Every match of the bracket exists from the start: size/2 opening matches,
-- halving each round down to the final.
create or replace function public.tournaments_create_matches()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  matches int := new.size / 2;
  r int := 1;
begin
  while matches >= 1 loop
    insert into public.tournament_matches (tournament_id, round, position)
    select new.id, r, p from generate_series(1, matches) p
    on conflict do nothing;
    matches := matches / 2;
    r := r + 1;
  end loop;
  return new;
end;
$$;

revoke execute on function public.tournaments_create_matches() from public, anon, authenticated;

drop trigger if exists tournaments_create_matches on public.tournaments;
create trigger tournaments_create_matches after insert on public.tournaments
  for each row execute function public.tournaments_create_matches();

-- The emcees on one side of a match: opening-round sides are stored; any later
-- side is the winning side of the match that feeds it (matches 2p-1 and 2p of
-- the round before). Returns an empty array while the side is not known.
create or replace function public.tournament_side_emcees(p_tournament_id text, p_round int, p_position int, p_side int)
returns text[]
language plpgsql
stable
set search_path = ''
as $$
declare
  feeder int;
  won smallint;
begin
  if p_round <= 1 then
    return coalesce(
      (select array_agg(e.emcee_id order by e.slot, e.emcee_id)
         from public.tournament_entrants e
        where e.tournament_id = p_tournament_id and e.position = p_position and e.side = p_side),
      '{}'
    );
  end if;
  feeder := 2 * p_position - 1 + (p_side - 1);
  select m.winner_side into won
    from public.tournament_matches m
   where m.tournament_id = p_tournament_id and m.round = p_round - 1 and m.position = feeder;
  if won is null then
    return '{}';
  end if;
  return public.tournament_side_emcees(p_tournament_id, p_round - 1, feeder, won);
end;
$$;

grant execute on function public.tournament_side_emcees(text, int, int, int) to anon, authenticated, service_role;

-- Saves one match atomically: its opening-round sides (round 1 only), the
-- battle that settled it and the winning side.
create or replace function public.set_tournament_match(
  p_tournament_id text,
  p_round int,
  p_position int,
  p_side1 text[],
  p_side2 text[],
  p_battle_id text,
  p_winner_side int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  m public.tournament_matches;
  rounds int;
  team int;
  side1 text[] := array(select distinct x from unnest(coalesce(p_side1, '{}')) x where x is not null and x <> '');
  side2 text[] := array(select distinct x from unnest(coalesce(p_side2, '{}')) x where x is not null and x <> '');
  current1 text[];
  current2 text[];
  sides_changed boolean := false;
  winner int := p_winner_side;
  battle record;
  fought text[];
  fought_winners text[];
  result_side int;
  next_match public.tournament_matches;
begin
  if not public.is_admin() then
    raise exception 'forbidden: admins only' using errcode = '42501';
  end if;

  select * into t from public.tournaments where id = p_tournament_id;
  if not found then
    raise exception 'tournament_not_found: %', p_tournament_id;
  end if;
  rounds := round(log(2, t.size))::int;
  team := case t.type when 'TWO_VS_TWO' then 2 else 1 end;

  select * into m from public.tournament_matches
   where tournament_id = p_tournament_id and round = p_round and position = p_position
   for update;
  if not found then
    raise exception 'tournament_match_not_found: round % match %', p_round, p_position;
  end if;

  if winner is not null and winner not in (1, 2) then
    raise exception 'tournament_winner_side: the winner must be side 1 or side 2';
  end if;

  -- Sides ---------------------------------------------------------------------
  current1 := public.tournament_side_emcees(p_tournament_id, p_round, p_position, 1);
  current2 := public.tournament_side_emcees(p_tournament_id, p_round, p_position, 2);
  if p_round = 1 then
    if cardinality(side1) not in (0, team) or cardinality(side2) not in (0, team) then
      raise exception 'tournament_side_size: each side needs % emcee(s), or none until announced', team;
    end if;
    if side1 && side2 then
      raise exception 'tournament_emcee_duplicate: an emcee can only enter a tournament once';
    end if;
    sides_changed := (select coalesce(array_agg(x order by x), '{}') from unnest(side1) x)
                       is distinct from (select coalesce(array_agg(x order by x), '{}') from unnest(current1) x)
                  or (select coalesce(array_agg(x order by x), '{}') from unnest(side2) x)
                       is distinct from (select coalesce(array_agg(x order by x), '{}') from unnest(current2) x);
  else
    if cardinality(side1) > 0 or cardinality(side2) > 0 then
      raise exception 'tournament_sides_fixed: only opening-round sides are entered; later sides come from the winners';
    end if;
    side1 := current1;
    side2 := current2;
  end if;

  -- Locked by the next round --------------------------------------------------
  if p_round < rounds and (
    sides_changed
    or p_battle_id is distinct from m.battle_id
    or winner is distinct from m.winner_side
  ) then
    select * into next_match from public.tournament_matches
     where tournament_id = p_tournament_id and round = p_round + 1 and position = (p_position + 1) / 2;
    if next_match.battle_id is not null or next_match.winner_side is not null then
      raise exception 'tournament_match_locked: clear the next round''s match before changing this one';
    end if;
  end if;

  if sides_changed
    and (m.battle_id is not null or m.winner_side is not null)
    and (p_battle_id is not null or winner is not null) then
    raise exception 'tournament_match_decided: clear this match''s battle and winner before changing its sides';
  end if;

  if (p_battle_id is not null or winner is not null)
    and (cardinality(side1) <> team or cardinality(side2) <> team) then
    raise exception 'tournament_sides_unknown: both sides must be known before a battle or winner is set';
  end if;

  -- Battle --------------------------------------------------------------------
  if p_battle_id is not null then
    select b.id, b.type, b.promo, b.part_of into battle from public.battles b where b.id = p_battle_id;
    if not found then
      raise exception 'tournament_battle_not_found: %', p_battle_id;
    end if;
    if battle.type <> t.type then
      raise exception 'tournament_battle_type: the battle must have the tournament''s format';
    end if;
    if battle.promo then
      raise exception 'tournament_battle_promo: a promo battle cannot settle a tournament match';
    end if;
    if battle.part_of is not null then
      raise exception 'tournament_battle_part: bind the part 1 battle, not a later part';
    end if;
    select coalesce(array_agg(be.emcee_id order by be.emcee_id), '{}'),
           coalesce(array_agg(be.emcee_id order by be.emcee_id) filter (where be.is_winner), '{}')
      into fought, fought_winners
      from public.battle_emcees be where be.battle_id = p_battle_id;
    if fought is distinct from (select array_agg(x order by x) from unnest(side1 || side2) x) then
      raise exception 'tournament_battle_mismatch: the battle''s emcees must be exactly the two sides of this match';
    end if;
    if exists (
      select 1 from public.tournament_matches o
       where o.battle_id = p_battle_id
         and (o.tournament_id, o.round, o.position) is distinct from (p_tournament_id, p_round, p_position)
    ) then
      raise exception 'tournament_battle_taken: this battle is already in a bracket';
    end if;
    if cardinality(fought_winners) > 0 then
      result_side := case
        when fought_winners <@ side1 then 1
        when fought_winners <@ side2 then 2
      end;
      if result_side is not null then
        if winner is null then
          winner := result_side;
        elsif winner <> result_side then
          raise exception 'tournament_winner_mismatch: the winner must match the battle''s result';
        end if;
      end if;
    end if;
  end if;

  -- Save ----------------------------------------------------------------------
  if p_round = 1 and sides_changed then
    delete from public.tournament_entrants where tournament_id = p_tournament_id and position = p_position;
    begin
      insert into public.tournament_entrants (tournament_id, emcee_id, position, side, slot)
      select p_tournament_id, s.emcee_id, p_position, s.side, s.slot
        from (
          select x as emcee_id, 1 as side, (o - 1)::smallint as slot from unnest(side1) with ordinality as u(x, o)
          union all
          select x, 2, (o - 1)::smallint from unnest(side2) with ordinality as u(x, o)
        ) s;
    exception when unique_violation then
      raise exception 'tournament_emcee_duplicate: an emcee can only enter a tournament once';
    end;
  end if;

  update public.tournament_matches
     set battle_id = p_battle_id, winner_side = winner, updated_at = now()
   where tournament_id = p_tournament_id and round = p_round and position = p_position;
end;
$$;

revoke execute on function public.set_tournament_match(text, int, int, text[], text[], text, int) from public, anon;
grant execute on function public.set_tournament_match(text, int, int, text[], text[], text, int) to authenticated, service_role;

-- Access ------------------------------------------------------------------------
-- Readable by anyone. Admins create and edit tournaments, superadmins delete
-- them; entrants and matches are only written through set_tournament_match.

alter table public.tournaments enable row level security;
alter table public.tournament_matches enable row level security;
alter table public.tournament_entrants enable row level security;

drop policy if exists "tournaments: public read" on public.tournaments;
create policy "tournaments: public read" on public.tournaments for select to anon, authenticated using (true);
drop policy if exists "tournaments: admin insert" on public.tournaments;
create policy "tournaments: admin insert" on public.tournaments for insert to authenticated with check (public.is_admin());
drop policy if exists "tournaments: admin update" on public.tournaments;
create policy "tournaments: admin update" on public.tournaments for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "tournaments: superadmin delete" on public.tournaments;
create policy "tournaments: superadmin delete" on public.tournaments for delete to authenticated using (public.is_superadmin());

drop policy if exists "tournament_matches: public read" on public.tournament_matches;
create policy "tournament_matches: public read" on public.tournament_matches for select to anon, authenticated using (true);
drop policy if exists "tournament_entrants: public read" on public.tournament_entrants;
create policy "tournament_entrants: public read" on public.tournament_entrants for select to anon, authenticated using (true);

grant select, insert, update, delete on public.tournaments to anon, authenticated, service_role;
grant select on public.tournament_matches, public.tournament_entrants to anon, authenticated;
grant select, insert, update, delete on public.tournament_matches, public.tournament_entrants to service_role;
