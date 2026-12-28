-- One user's line corrections of one battle are listed, read and reviewed
-- together (openspec change group-verse-correction-reviews). They stay one
-- feedbacks row per line, which the website relies on.

-- The admin feedback list: one row per item, except that 'verse' rows of the
-- same battle, author and status are one row. Runs with the caller's rights, so
-- the policies of feedbacks decide what it returns. Corrections whose author
-- is gone cannot be told apart by sender, so each keeps its own row.
create view public.feedback_inbox
with (security_invoker = true) as
select
  g.*,
  p.first_name as author_first_name,
  p.last_name as author_last_name,
  case g.page
    when 'verse' then (select b.slug from public.battles b where b.id = g.page_id)
    when 'battle' then (select b.slug from public.battles b where b.id = g.page_id)
    when 'emcee' then (select e.slug from public.emcees e where e.id = g.page_id)
    when 'league' then (select l.slug from public.leagues l where l.id = g.page_id)
    when 'location' then (select l.slug from public.locations l where l.id = g.page_id)
    when 'event' then (select e.slug from public.events e where e.id = g.page_id)
    when 'tournament' then (select t.slug from public.tournaments t where t.id = g.page_id)
  end as slug
from (
  select
    (array_agg(f.id order by f.created_at desc, f.id desc))[1] as id,
    f.page,
    f.page_id,
    f.status,
    f.created_by,
    (array_agg(f.content order by f.created_at desc, f.id desc))[1] as content,
    (array_agg(f.field order by f.created_at desc, f.id desc))[1] as field,
    (array_agg(f.ip_address order by f.created_at desc, f.id desc))[1] as ip_address,
    max(f.created_at) as created_at,
    max(f.updated_at) as updated_at,
    jsonb_agg(
      jsonb_build_object('id', f.id, 'content', f.content)
      order by f.created_at desc, f.id desc
    ) as items
  from public.feedbacks f
  group by
    f.page, f.page_id, f.status, f.created_by,
    case when f.page = 'verse' and f.created_by is not null then null else f.id end
) g
left join public.profiles p on p.id = g.created_by;

revoke all on public.feedback_inbox from public, anon, authenticated;
grant select on public.feedback_inbox to authenticated, service_role;

-- Everything one review shows, in one call: the corrections, the transcript
-- they belong to, the lines with rhyme tags and the annotations per line.
create function public.admin_line_corrections(p_battle text, p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'line_correction_forbidden: only admins can review corrections';
  end if;
  return jsonb_build_object(
    'battle', (
      select jsonb_build_object('id', b.id, 'name', b.name)
      from public.battles b where b.id = p_battle
    ),
    'lines', coalesce(
      (select b.verses from public.battles b where b.id = p_battle), '[]'::jsonb
    ),
    'taggedLineIds', coalesce((
      select jsonb_agg(distinct t.tag -> 'lineId')
      from public.battles b,
        jsonb_array_elements(coalesce(b.rhyme_tags, '[]'::jsonb)) as t(tag)
      where b.id = p_battle
    ), '[]'::jsonb),
    'annotations', coalesce((
      select jsonb_agg(jsonb_build_object('lineUid', a.line_uid, 'lineId', a.line_id, 'count', a.n))
      from (
        select line_uid, line_id, count(*) as n
        from public.line_annotations
        where battle_id = p_battle
        group by line_uid, line_id
      ) a
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', f.id, 'status', f.status, 'content', f.content, 'createdAt', f.created_at
        )
        order by f.created_at, f.id
      )
      from public.feedbacks f
      where f.id = any(coalesce(p_ids, '{}')) and f.page = 'verse' and f.page_id = p_battle
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.admin_line_corrections(text, text[]) from public, anon;
grant execute on function public.admin_line_corrections(text, text[]) to authenticated, service_role;

-- Applies a review: p_decisions is [{ id, decision: 'approve' | 'reject',
-- suggested }], `suggested` being the text the admin read. Everything is saved
-- or nothing is, and the battle is written once however many lines change.
-- Returns the battle's verse revision.
create function public.review_line_corrections(p_battle text, p_decisions jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids text[];
  v_decision record;
  v_feedback public.feedbacks%rowtype;
  v_content jsonb;
  v_line_id integer;
  v_line_uid text;
  v_original text;
  v_suggested text;
  v_verses jsonb;
  v_revision integer;
  v_index integer;
  v_changed integer[] := '{}';
  v_approved text[] := '{}';
  v_rejected text[] := '{}';
begin
  if not public.is_admin() then
    raise exception 'line_correction_forbidden: only admins can approve corrections';
  end if;
  if jsonb_typeof(p_decisions) is distinct from 'array' or jsonb_array_length(p_decisions) = 0 then
    raise exception 'line_correction_invalid: no decisions';
  end if;
  select array_agg(d ->> 'id') into v_ids from jsonb_array_elements(p_decisions) d;
  if cardinality(v_ids) <> (select count(distinct i) from unnest(v_ids) i) then
    raise exception 'line_correction_invalid: a correction is missing or decided twice';
  end if;

  -- Corrections before the battle, always in the same order, so two reviews
  -- wait for each other instead of deadlocking.
  perform 1 from public.feedbacks where id = any(v_ids) order by id for update;

  select coalesce(verses, '[]'::jsonb), verses_revision into v_verses, v_revision
  from public.battles where id = p_battle for update;
  -- Without the battle a correction can still be rejected, never approved.

  for v_decision in
    select d ->> 'id' as id, d ->> 'decision' as decision, d ->> 'suggested' as suggested
    from jsonb_array_elements(p_decisions) d
  loop
    select * into v_feedback from public.feedbacks where id = v_decision.id;
    if not found or v_feedback.page <> 'verse' or v_feedback.page_id <> p_battle then
      raise exception 'line_correction_not_found: %', v_decision.id;
    end if;
    if v_feedback.status <> 'pending' then
      raise exception 'line_correction_not_pending: %', v_decision.id;
    end if;
    if v_decision.decision = 'reject' then
      v_rejected := v_rejected || v_decision.id;
      continue;
    elsif v_decision.decision is distinct from 'approve' then
      raise exception 'line_correction_invalid: unknown decision for %', v_decision.id;
    end if;

    begin
      v_content := v_feedback.content::jsonb;
    exception when others then
      raise exception 'line_correction_invalid: content is not JSON';
    end;
    if jsonb_typeof(v_content) is distinct from 'object'
      or jsonb_typeof(v_content -> 'lineId') is distinct from 'number'
      or jsonb_typeof(v_content -> 'original') is distinct from 'string'
      or jsonb_typeof(v_content -> 'suggested') is distinct from 'string' then
      raise exception 'line_correction_invalid: missing lineId, original or suggested';
    end if;
    v_line_id := (v_content ->> 'lineId')::integer;
    v_line_uid := nullif(v_content ->> 'lineUid', '');
    v_original := v_content ->> 'original';
    v_suggested := trim(v_content ->> 'suggested');
    if v_decision.suggested is not null and trim(v_decision.suggested) <> v_suggested then
      raise exception 'line_correction_changed: the author changed the suggestion';
    end if;
    if v_suggested = '' or v_suggested = trim(v_original) then
      raise exception 'line_correction_invalid: suggestion is empty or unchanged';
    end if;
    if v_verses is null then
      raise exception 'line_correction_not_found: battle %', p_battle;
    end if;

    select e.ordinality - 1 into v_index
    from jsonb_array_elements(v_verses) with ordinality as e(line, ordinality)
    where case
      when v_line_uid is not null then e.line ->> 'uid' = v_line_uid
      else (e.line ->> 'id')::integer = v_line_id
    end
    limit 1;
    if v_index is null or v_verses -> v_index ->> 'text' is distinct from v_original then
      raise exception 'line_correction_stale: the line has changed since the correction was sent';
    end if;

    v_verses := jsonb_set(v_verses, array[v_index::text, 'text'], to_jsonb(v_suggested));
    v_changed := v_changed || (v_verses -> v_index ->> 'id')::integer;
    v_approved := v_approved || v_decision.id;
  end loop;

  if cardinality(v_approved) > 0 then
    update public.battles set
      verses = v_verses,
      rhyme_tags = nullif(
        coalesce((
          select jsonb_agg(t)
          from jsonb_array_elements(coalesce(rhyme_tags, '[]'::jsonb)) t
          where not coalesce((t ->> 'lineId')::integer = any(v_changed), false)
        ), '[]'::jsonb),
        '[]'::jsonb
      ),
      verses_revision = verses_revision + 1
    where id = p_battle
    returning verses_revision into v_revision;
    update public.feedbacks set status = 'approved' where id = any(v_approved);
  end if;
  if cardinality(v_rejected) > 0 then
    update public.feedbacks set status = 'rejected' where id = any(v_rejected);
  end if;

  return v_revision;
end;
$$;

revoke execute on function public.review_line_corrections(text, jsonb) from public, anon;
grant execute on function public.review_line_corrections(text, jsonb) to authenticated, service_role;

-- Same rules, one correction: kept for consoles that are already deployed.
create or replace function public.approve_line_correction(
  p_feedback_id text,
  p_suggested text default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_battle text;
begin
  if not public.is_admin() then
    raise exception 'line_correction_forbidden: only admins can approve corrections';
  end if;
  select page_id into v_battle
  from public.feedbacks where id = p_feedback_id and page = 'verse';
  if not found then
    raise exception 'line_correction_not_found: %', p_feedback_id;
  end if;
  return public.review_line_corrections(
    v_battle,
    jsonb_build_array(
      jsonb_build_object('id', p_feedback_id, 'decision', 'approve', 'suggested', p_suggested)
    )
  );
end;
$$;
