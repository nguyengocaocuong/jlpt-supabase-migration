-- Supabase Storage bucket for JLPT listening audio (step 3).
-- Run in the SQL Editor AFTER the project exists and schema.sql has run.
-- Bucket is public-read so the practice web can stream mp3s; no public write.

insert into storage.buckets (id, name, public)
values ('listening-audio', 'listening-audio', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read listening audio'
  ) then
    create policy "Public read listening audio"
      on storage.objects for select
      to anon
      using (bucket_id = 'listening-audio');
  end if;
end $$;
