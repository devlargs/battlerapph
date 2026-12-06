create function public.web_sitemap_rows(p_kind text)
returns table (handle text, updated_at timestamptz, created_at timestamptz, id text)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if p_kind = 'battles' then
    return query select coalesce(b.slug, b.id), b.updated_at, b.created_at, b.id from public.battles b;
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
  else
    raise exception 'web_sitemap_kind: unknown kind %', p_kind;
  end if;
end;
$$;

create or replace function public.web_sitemap_page(p_kind text, p_limit integer default 1000, p_offset integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with page as (
    select r.handle, r.updated_at, r.created_at, r.id
    from public.web_sitemap_rows(p_kind) r
    order by r.created_at, r.id
    limit public.web_clamp(p_limit, 1, 1000)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(jsonb_build_object('handle', p.handle, 'updatedAt', p.updated_at) order by p.created_at, p.id)
      from page p
    ), '[]'::jsonb),
    'totalCount', (select count(*) from public.web_sitemap_rows(p_kind))
  )
$$;

create function public.web_sitemap_index(p_chunk integer default 10000)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with kinds(kind) as (values ('battles'), ('emcees'), ('events'), ('locations')),
  numbered as (
    select k.kind, r.updated_at,
      (row_number() over (partition by k.kind order by r.created_at, r.id) - 1) / greatest(coalesce(p_chunk, 10000), 1) as chunk
    from kinds k
    cross join lateral public.web_sitemap_rows(k.kind) r
  ),
  chunks as (
    select kind, chunk, max(updated_at) as lastmod from numbered group by kind, chunk
  )
  select jsonb_object_agg(k.kind, coalesce((
    select jsonb_agg(c.lastmod order by c.chunk) from chunks c where c.kind = k.kind
  ), '[]'::jsonb))
  from kinds k
$$;

grant execute on function public.web_sitemap_rows(text) to anon, authenticated, service_role;
grant execute on function public.web_sitemap_page(text, integer, integer) to anon, authenticated, service_role;
grant execute on function public.web_sitemap_index(integer) to anon, authenticated, service_role;
