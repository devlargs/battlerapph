-- The sitemap's transcript rule (issue #40), read from the compact per-battle
-- word index instead of the battle_lines primary key: about 160 pages instead
-- of 5,600, so a cold sitemap stays inside the anon statement timeout.
create or replace function public.web_sitemap_rows(p_kind text)
returns table (handle text, updated_at timestamptz, created_at timestamptz, id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_kind = 'battles' then
    return query
      select coalesce(b.slug, b.id), b.updated_at, b.created_at, b.id
      from public.battles b
      where case
        when b.id in (select w.battle_id from public.battle_lyric_words w where cardinality(w.word_ids) > 0) then true
        else coalesce(trim(b.verse), '') <> ''
      end;
  elsif p_kind = 'emcees' then
    return query select coalesce(e.slug, e.id), e.updated_at, e.created_at, e.id from public.emcees e;
  elsif p_kind = 'events' then
    return query select coalesce(ev.slug, ev.id), ev.updated_at, ev.created_at, ev.id from public.events ev;
  elsif p_kind = 'locations' then
    return query
      select coalesce(l.slug, l.id), greatest(l.updated_at, max(ev.updated_at)), l.created_at, l.id
      from public.locations l
      left join public.events ev on ev.location_id = l.id
      group by l.id;
  elsif p_kind = 'tournaments' then
    return query
      select coalesce(t.slug, t.id), greatest(t.updated_at, max(m.updated_at)), t.created_at, t.id
      from public.tournaments t
      left join public.tournament_matches m on m.tournament_id = t.id
      group by t.id;
  elsif p_kind = 'leagues' then
    return query
      select coalesce(l.slug, l.id), greatest(l.updated_at, max(ev.updated_at)), l.created_at, l.id
      from public.leagues l
      left join public.events ev on ev.league_id = l.id
      group by l.id;
  else
    raise exception 'web_sitemap_kind: unknown kind %', p_kind;
  end if;
end;
$$;
