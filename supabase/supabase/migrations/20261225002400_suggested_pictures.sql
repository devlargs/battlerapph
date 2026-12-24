-- Pictures sent with an emcee avatar suggestion (openspec change
-- emcee-suggest-avatar). Private: nothing a visitor sends is public before an
-- admin approves it. Only the submit function adds files (service role, so
-- there is no insert policy), at `emcee/<uuid>.<ext>`, and stores that path as
-- the feedback's content. The sender reads a file through their own feedback.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('suggestions', 'suggestions', false, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "suggestions: admin or sender read" on storage.objects
  for select to authenticated using (
    bucket_id = 'suggestions'
    and (
      public.is_admin()
      or exists (
        select 1 from public.feedbacks f
        where f.created_by = (select auth.uid())
          and f.page = 'emcee'
          and f.field = 'image'
          and f.content = objects.name
      )
    )
  );

create policy "suggestions: superadmin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'suggestions' and public.is_superadmin());
