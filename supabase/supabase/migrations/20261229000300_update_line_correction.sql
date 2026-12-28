-- The author of a pending line correction can change its text (openspec change
-- edit-pending-line-corrections).
--
-- feedbacks has no client update policy for authors; like withdraw_feedback,
-- this is a narrow security definer write. It keeps the row, so it adds
-- nothing to the hourly limits, and applies the rules the submit function
-- applies to a new correction.
--
-- approve_line_correction gains the suggestion the admin reviewed: when the
-- author changed it since, the approval is refused instead of publishing a
-- text nobody read. Optional, so a console that sends only the id still works.

create function public.update_line_correction(p_id text, p_suggested text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.feedbacks%rowtype;
  v_content jsonb;
  v_line_uid text;
  v_original text;
  v_suggested text := trim(coalesce(p_suggested, ''));
  v_current text;
begin
  select * into v_row
  from public.feedbacks
  where id = p_id and created_by = auth.uid() and page = 'verse'
  for update;
  if not found or v_row.status <> 'pending' then
    raise exception 'line_correction_not_pending: %', p_id;
  end if;

  begin
    v_content := v_row.content::jsonb;
  exception when others then
    raise exception 'line_correction_invalid: content is not JSON';
  end;
  if jsonb_typeof(v_content) <> 'object' or jsonb_typeof(v_content -> 'original') is distinct from 'string' then
    raise exception 'line_correction_invalid: not a line correction';
  end if;
  v_line_uid := nullif(v_content ->> 'lineUid', '');
  v_original := v_content ->> 'original';
  if v_suggested = '' or char_length(v_suggested) > 1000 or v_suggested = trim(v_original) then
    raise exception 'line_correction_invalid: suggestion is empty, too long or unchanged';
  end if;

  select e.line ->> 'text' into v_current
  from public.battles b,
    jsonb_array_elements(coalesce(b.verses, '[]'::jsonb)) as e(line)
  where b.id = v_row.page_id
    and case
      when v_line_uid is not null then e.line ->> 'uid' = v_line_uid
      else e.line ->> 'id' = v_content ->> 'lineId'
    end
  limit 1;
  if v_current is distinct from v_original then
    raise exception 'line_correction_stale: the line has changed since the correction was sent';
  end if;

  update public.feedbacks
  set content = jsonb_set(v_content, '{suggested}', to_jsonb(v_suggested))::text
  where id = p_id
  returning * into v_row;
  return jsonb_build_object('id', v_row.id, 'updatedAt', v_row.updated_at);
end;
$$;

revoke execute on function public.update_line_correction(text, text) from public, anon;
grant execute on function public.update_line_correction(text, text) to authenticated, service_role;

drop function public.approve_line_correction(text);

create function public.approve_line_correction(
  p_feedback_id text,
  p_suggested text default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_feedback public.feedbacks%rowtype;
  v_content jsonb;
  v_line_id integer;
  v_line_uid text;
  v_original text;
  v_suggested text;
  v_verses jsonb;
  v_index integer;
  v_revision integer;
begin
  if not public.is_admin() then
    raise exception 'line_correction_forbidden: only admins can approve corrections';
  end if;

  select * into v_feedback from public.feedbacks where id = p_feedback_id for update;
  if not found or v_feedback.page <> 'verse' then
    raise exception 'line_correction_not_found: %', p_feedback_id;
  end if;
  if v_feedback.status <> 'pending' then
    raise exception 'line_correction_not_pending: %', p_feedback_id;
  end if;

  begin
    v_content := v_feedback.content::jsonb;
  exception when others then
    raise exception 'line_correction_invalid: content is not JSON';
  end;
  if jsonb_typeof(v_content) <> 'object'
    or jsonb_typeof(v_content -> 'lineId') <> 'number'
    or jsonb_typeof(v_content -> 'original') <> 'string'
    or jsonb_typeof(v_content -> 'suggested') <> 'string' then
    raise exception 'line_correction_invalid: missing lineId, original or suggested';
  end if;
  v_line_id := (v_content ->> 'lineId')::integer;
  v_line_uid := nullif(v_content ->> 'lineUid', '');
  v_original := v_content ->> 'original';
  v_suggested := trim(v_content ->> 'suggested');
  if p_suggested is not null and trim(p_suggested) <> v_suggested then
    raise exception 'line_correction_changed: the author changed the suggestion';
  end if;
  if v_suggested = '' or v_suggested = trim(v_original) then
    raise exception 'line_correction_invalid: suggestion is empty or unchanged';
  end if;

  select verses into v_verses from public.battles where id = v_feedback.page_id for update;
  if not found then
    raise exception 'line_correction_not_found: battle %', v_feedback.page_id;
  end if;

  select e.ordinality - 1 into v_index
  from jsonb_array_elements(coalesce(v_verses, '[]'::jsonb)) with ordinality as e(line, ordinality)
  where case
    when v_line_uid is not null then e.line ->> 'uid' = v_line_uid
    else (e.line ->> 'id')::integer = v_line_id
  end
  limit 1;

  if v_index is null or v_verses -> v_index ->> 'text' is distinct from v_original then
    raise exception 'line_correction_stale: the line has changed since the correction was sent';
  end if;
  v_line_id := (v_verses -> v_index ->> 'id')::integer;

  update public.battles set
    verses = jsonb_set(verses, array[v_index::text, 'text'], to_jsonb(v_suggested)),
    rhyme_tags = nullif(
      coalesce((
        select jsonb_agg(t)
        from jsonb_array_elements(coalesce(rhyme_tags, '[]'::jsonb)) t
        where (t ->> 'lineId')::integer is distinct from v_line_id
      ), '[]'::jsonb),
      '[]'::jsonb
    ),
    verses_revision = verses_revision + 1
  where id = v_feedback.page_id
  returning verses_revision into v_revision;

  update public.feedbacks set status = 'approved' where id = p_feedback_id;

  return v_revision;
end;
$$;

revoke execute on function public.approve_line_correction(text, text) from public, anon;
grant execute on function public.approve_line_correction(text, text) to authenticated, service_role;
