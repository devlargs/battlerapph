-- Lyric line corrections (openspec change lyric-line-corrections).
--
-- Signed-in fans send a line correction through the submit edge function as
-- feedback with page 'verse', page_id the battle id and content
-- {"lineId": n, "lineUid": "..." | null, "original": "...", "suggested": "..."}.
-- An admin approves it here in one transaction: the line's text becomes the
-- suggestion, that line's rhyme tags go (their offsets no longer fit), the
-- save counts as a verse save (verses_revision + 1, so an open verses editor
-- cannot overwrite it) and the feedback is approved. Security definer because
-- admins cannot read battles.verses directly (issue #12); is_admin() is
-- checked first. Returns the battle's new verses_revision.

create function public.approve_line_correction(p_feedback_id text)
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

revoke execute on function public.approve_line_correction(text) from public, anon;
grant execute on function public.approve_line_correction(text) to authenticated, service_role;
