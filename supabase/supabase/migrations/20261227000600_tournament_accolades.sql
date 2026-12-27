-- Tournament results give accolades: the final's winners are champions, its
-- losers finalists, and the losers of the semifinals semi-finalists. They are
-- kept in emcees.accolades next to the ones typed by hand. Tournament names are
-- unique, so an accolade's exact text says which tournament it belongs to.

-- Champion, finalist and semi-finalist, in that order.
create function public.tournament_accolades(p_name text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    '🏆 ' || p_name || ' Champion',
    '🥈 ' || p_name || ' Finalist',
    '🥉 ' || p_name || ' Semi-Finalist'
  ]
$$;

create function public.sync_tournament_accolades(p_tournament_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tournaments;
  labels text[];
  final_round int;
  final_winner int;
  holders text[];
begin
  select * into t from public.tournaments where id = p_tournament_id;
  if not found then
    return;
  end if;
  labels := public.tournament_accolades(t.name);
  final_round := round(log(2, t.size))::int;
  select m.winner_side into final_winner
    from public.tournament_matches m
   where m.tournament_id = t.id and m.round = final_round and m.position = 1;

  for place in 1..3 loop
    if place = 3 then
      select coalesce(array_agg(s.emcee_id), '{}') into holders
        from public.tournament_matches m
        cross join lateral unnest(
          public.tournament_side_emcees(t.id, m.round, m.position, 3 - m.winner_side)
        ) as s(emcee_id)
       where m.tournament_id = t.id and m.round = final_round - 1 and m.winner_side is not null;
    elsif final_winner is null then
      holders := '{}';
    else
      holders := public.tournament_side_emcees(
        t.id, final_round, 1, case place when 1 then final_winner else 3 - final_winner end
      );
    end if;

    update public.emcees e
       set accolades = array_remove(e.accolades, labels[place])
     where labels[place] = any (e.accolades) and e.id <> all (holders);
    update public.emcees e
       set accolades = array_append(e.accolades, labels[place])
     where e.id = any (holders) and labels[place] <> all (e.accolades);
  end loop;
end;
$$;

create function public.tournament_match_accolades()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.tournaments t
     where t.id = new.tournament_id and new.round >= round(log(2, t.size))::int - 1
  ) then
    perform public.sync_tournament_accolades(new.tournament_id);
  end if;
  return null;
end;
$$;

create trigger tournament_match_accolades after update of winner_side on public.tournament_matches
  for each row when (old.winner_side is distinct from new.winner_side)
  execute function public.tournament_match_accolades();

create function public.tournament_renamed_accolades()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  before_labels text[] := public.tournament_accolades(old.name);
  after_labels text[] := public.tournament_accolades(new.name);
begin
  for place in 1..3 loop
    update public.emcees e
       set accolades = array_replace(e.accolades, before_labels[place], after_labels[place])
     where before_labels[place] = any (e.accolades);
  end loop;
  return null;
end;
$$;

-- Fires on any update: tournaments_check trims the name before it is stored.
create trigger tournament_renamed_accolades after update on public.tournaments
  for each row when (old.name is distinct from new.name)
  execute function public.tournament_renamed_accolades();

create function public.tournament_deleted_accolades()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  label text;
begin
  foreach label in array public.tournament_accolades(old.name) loop
    update public.emcees e
       set accolades = array_remove(e.accolades, label)
     where label = any (e.accolades);
  end loop;
  return null;
end;
$$;

create trigger tournament_deleted_accolades after delete on public.tournaments
  for each row execute function public.tournament_deleted_accolades();

revoke execute on function
  public.tournament_accolades(text),
  public.sync_tournament_accolades(text),
  public.tournament_match_accolades(),
  public.tournament_renamed_accolades(),
  public.tournament_deleted_accolades()
from public, anon, authenticated;

-- Tournaments already decided, oldest first so accolades read in order.
do $$
declare
  t record;
begin
  for t in select id from public.tournaments order by year_commenced nulls last, lower(name) loop
    perform public.sync_tournament_accolades(t.id);
  end loop;
end;
$$;
