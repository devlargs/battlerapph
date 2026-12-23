-- Emcee directory cards show total views: every web_search_emcees hit carries
-- totalViews, the total YouTube views of the emcee's battles with each battle
-- group (main battle and its parts) counted once, the same total the profile
-- and the "Most viewed" sort use. Computed for the returned page only.

create or replace function public.web_search_emcees(
  p_query text default '',
  p_sort text default 'alias_asc',
  p_limit integer default 24,
  p_offset integer default 0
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
          || jsonb_build_object('totalViews', coalesce(pv.total, 0))
        order by page.position
      )
      from page
      left join page_views pv on pv.emcee_id = page.id
    ), '[]'::jsonb),
    'totalHits', (select count(*) from matches),
    'limit', public.web_clamp(p_limit, 1, 100),
    'offset', greatest(coalesce(p_offset, 0), 0)
  )
$$;
