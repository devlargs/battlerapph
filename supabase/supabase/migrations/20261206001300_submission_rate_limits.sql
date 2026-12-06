-- Issue #16: rate limits for the submit edge function.
-- submission_limit() is what the function asks before it pays for a reCAPTCHA
-- check; submissions_guard enforces the same limits on insert so concurrent
-- requests cannot slip past that check.
--   contact:  5 an hour per IP
--   feedback: 10 an hour per user, 30 an hour per IP
-- A blank or null IP skips the IP limits.

create index contacts_ip_created_idx on public.contacts (ip_address, created_at desc);
create index feedbacks_ip_created_idx on public.feedbacks (ip_address, created_at desc);

create or replace function public.submission_limit(p_kind text, p_ip text, p_user uuid)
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
    ) >= 10 then
      return 'feedback_user_limit';
    end if;
    if v_ip is not null and (
      select count(*) from public.feedbacks f
      where f.ip_address = v_ip and f.created_at > v_since
    ) >= 30 then
      return 'feedback_ip_limit';
    end if;
    return null;
  end if;

  raise exception 'submission_kind_invalid' using errcode = '22023';
end;
$$;

revoke execute on function public.submission_limit(text, text, uuid) from public, anon, authenticated;
grant execute on function public.submission_limit(text, text, uuid) to service_role;

create or replace function public.submissions_guard()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kind text := case tg_table_name when 'contacts' then 'contact' else 'feedback' end;
  v_ip text := nullif(btrim(coalesce(new.ip_address, '')), '');
  v_problem text;
begin
  if v_kind = 'feedback' and new.created_by is not null then
    perform pg_advisory_xact_lock(hashtext('submit:feedback:user:' || new.created_by::text));
  end if;
  if v_ip is not null then
    perform pg_advisory_xact_lock(hashtext('submit:' || v_kind || ':ip:' || v_ip));
  end if;

  v_problem := public.submission_limit(v_kind, v_ip, case when v_kind = 'feedback' then new.created_by end);
  if v_problem is not null then
    raise exception '%', v_problem using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke execute on function public.submissions_guard() from public, anon, authenticated;

create trigger contacts_submissions_guard before insert on public.contacts
  for each row execute function public.submissions_guard();
create trigger feedbacks_submissions_guard before insert on public.feedbacks
  for each row execute function public.submissions_guard();
