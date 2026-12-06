-- Neither app uses the `avatars` bucket or the `creators` table, so both go.
-- The bucket is deleted only when it holds no files: hosted Supabase refuses
-- to delete a bucket with objects, and a non-empty one is left (without its
-- policies) to be emptied and removed with the Storage API. Hosted Supabase
-- also blocks direct deletes from storage tables unless
-- storage.allow_delete_query is on for the transaction.

drop policy if exists "avatars: owner insert" on storage.objects;
drop policy if exists "avatars: owner update" on storage.objects;
drop policy if exists "avatars: owner delete" on storage.objects;

select set_config('storage.allow_delete_query', 'true', true);

delete from storage.buckets b
where b.id = 'avatars'
  and not exists (select 1 from storage.objects o where o.bucket_id = 'avatars');

drop table if exists public.creators;
