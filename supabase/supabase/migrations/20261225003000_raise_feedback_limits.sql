-- Contributors reached the feedback limit while correcting one battle.
--   contact:  5 an hour per IP (unchanged)
--   feedback: 100 an hour per user, 500 an hour per IP (were 10 and 30)
--   uploaded avatar pictures: 10 an hour per user, 30 an hour per IP
-- A blank or null IP skips the IP limits. p_picture has a default so the
-- submit function deployed before this migration keeps working.

drop function public.submission_limit(text, text, uuid);

create function public.submission_limit(p_kind text, p_ip text, p_user uuid, p_picture boolean default false)
returns text
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_since timestamptz := now() - interval '1 hour';
  v_ip text := nullif(btrim(coalesce(p_ip, '')), '');
begin
  if p_kind = 'contact' then
    if v_ip is not null and (
      select count(*) from public.contacts c
      where c.ip_address = v_ip and c.created_at > v_since
    ) >= 5 then
      return 'contact_ip_limit';
    end if;
    return null;
  end if;

  if p_kind = 'feedback' then
    if p_user is not null and (
      select count(*) from public.feedbacks f
      where f.created_by = p_user and f.created_at > v_since
    ) >= 100 then
      return 'feedback_user_limit';
    end if;
    if v_ip is not null and (
      select count(*) from public.feedbacks f
      where f.ip_address = v_ip and f.created_at > v_since
    ) >= 500 then
      return 'feedback_ip_limit';
    end if;
    if p_picture then
      if p_user is not null and (
        select count(*) from public.feedbacks f
        where f.created_by = p_user and f.created_at > v_since
          and f.page = 'emcee' and f.field = 'image' and f.content like 'emcee/%'
      ) >= 10 then
        return 'feedback_picture_user_limit';
      end if;
      if v_ip is not null and (
        select count(*) from public.feedbacks f
        where f.ip_address = v_ip and f.created_at > v_since
          and f.page = 'emcee' and f.field = 'image' and f.content like 'emcee/%'
      ) >= 30 then
        return 'feedback_picture_ip_limit';
      end if;
    end if;
    return null;
  end if;

  raise exception 'submission_kind_invalid' using errcode = '22023';
end;
$$;

revoke execute on function public.submission_limit(text, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.submission_limit(text, text, uuid, boolean) to service_role;

create or replace function public.submissions_guard()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kind text := case tg_table_name when 'contacts' then 'contact' else 'feedback' end;
  v_ip text := nullif(btrim(coalesce(new.ip_address, '')), '');
  v_picture boolean := false;
  v_problem text;
begin
  if v_kind = 'feedback' then
    v_picture := coalesce(new.page = 'emcee' and new.field = 'image' and new.content like 'emcee/%', false);
    if new.created_by is not null then
      perform pg_advisory_xact_lock(hashtext('submit:feedback:user:' || new.created_by::text));
    end if;
  end if;
  if v_ip is not null then
    perform pg_advisory_xact_lock(hashtext('submit:' || v_kind || ':ip:' || v_ip));
  end if;

  v_problem := public.submission_limit(v_kind, v_ip, case when v_kind = 'feedback' then new.created_by end, v_picture);
  if v_problem is not null then
    raise exception '%', v_problem using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke execute on function public.submissions_guard() from public, anon, authenticated;
