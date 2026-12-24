-- The emcee directory by first letter (/emcees?letter=a) and the facts its cards
-- show. web_search_emcees gains an optional letter and returns each hit's
-- record, number of battles (parts counted once) and hometown. It is dropped
-- first: a second overload would make four-argument calls ambiguous.

create function public.web_alias_letter(p_alias text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when left(lower(ltrim(p_alias)), 1) collate "C" between 'a' and 'z'
      then left(lower(ltrim(p_alias)), 1)
    else 'other'
  end
$$;

drop function public.web_search_emcees(text, text, integer, integer);

create function public.web_search_emcees(
  p_query text default '',
  p_sort text default 'alias_asc',
  p_limit integer default 24,
  p_offset integer default 0,
  p_letter text default null
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with q as (
    select
      nullif(trim(coalesce(p_query, '')), '') as text,
      public.web_like_pattern(p_query) as pattern,
      trim(coalesce(p_query, '')) || '%' as prefix
  ),
  scored as (
    select
      e.id,
      e.alias,
      case
        when q.text is null then 0
        when e.alias ilike q.prefix then 4
        when e.alias ilike q.pattern
          or exists (select 1 from unnest(e.other_aliases) a where a ilike q.pattern) then 3
        when concat_ws(' ', e.first_name, e.last_name) ilike q.pattern
          or extensions.word_similarity(q.text, e.alias) >= 0.5 then 2
        when e.short_description ilike q.pattern or e.long_description ilike q.pattern then 1
        else -1
      end as score
    from public.emcees e
    cross join q
    where nullif(p_letter, '') is null or public.web_alias_letter(e.alias) = lower(p_letter)
  ),
  matches as (
    select * from scored where score >= 0
  ),
  emcee_groups as (
    select distinct be.emcee_id, coalesce(b.part_of, b.id) as main_id
    from public.battle_emcees be
    join public.battles b on b.id = be.battle_id
    where p_sort = 'views_desc'
      and be.emcee_id in (select id from matches)
  ),
  views as (
    select eg.emcee_id, sum(g.youtube_views)::bigint as total
    from emcee_groups eg
    join public.battles g on g.id = eg.main_id or g.part_of = eg.main_id
    group by eg.emcee_id
  ),
  page as (
    select m.*, row_number() over (
      order by
        m.score desc,
        case when p_sort = 'views_desc' then coalesce(v.total, 0) end desc,
        case when p_sort = 'alias_desc' then lower(m.alias) end desc,
        lower(m.alias),
        m.id
    ) as position
    from matches m
    left join views v on v.emcee_id = m.id
    order by position
    limit public.web_clamp(p_limit, 1, 100)
    offset greatest(coalesce(p_offset, 0), 0)
  ),
  page_groups as (
    select distinct be.emcee_id, coalesce(b.part_of, b.id) as main_id
    from public.battle_emcees be
    join public.battles b on b.id = be.battle_id
    where be.emcee_id in (select id from page)
  ),
  page_battles as (
    select emcee_id, count(*) as total from page_groups group by emcee_id
  ),
  page_records as (
    select * from public.emcee_records(array(select id from page))
  ),
  page_views as (
    select pg.emcee_id, coalesce(sum(g.youtube_views), 0)::bigint as total
    from page_groups pg
    join public.battles g on g.id = pg.main_id or g.part_of = pg.main_id
    group by pg.emcee_id
  )
  select jsonb_build_object(
    'hits', coalesce((
      select jsonb_agg(
        public.web_emcee_hit(page.id)
          || jsonb_build_object(
            'totalViews', coalesce(pv.total, 0),
            'battleCount', coalesce(pb.total, 0),
            'wins', coalesce(pr.wins, 0),
            'losses', coalesce(pr.losses, 0),
            'hometown', e.hometown
          )
        order by page.position
      )
      from page
      join public.emcees e on e.id = page.id
      left join page_views pv on pv.emcee_id = page.id
      left join page_battles pb on pb.emcee_id = page.id
      left join page_records pr on pr.emcee_id = page.id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;

create function public.web_emcee_letters()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('letter', l.letter, 'emcees', l.emcees, 'updatedAt', l.updated_at)
    order by l.letter = 'other', l.letter
  ), '[]'::jsonb)
  from (
    select
      public.web_alias_letter(e.alias) as letter,
      count(*) as emcees,
      max(e.updated_at) as updated_at
    from public.emcees e
    group by 1
  ) l
$$;

revoke all on function public.web_alias_letter(text) from public;
revoke all on function public.web_search_emcees(text, text, integer, integer, text) from public;
revoke all on function public.web_emcee_letters() from public;
grant execute on function public.web_alias_letter(text) to anon, authenticated, service_role;
grant execute on function public.web_search_emcees(text, text, integer, integer, text) to anon, authenticated, service_role;
grant execute on function public.web_emcee_letters() to anon, authenticated, service_role;
