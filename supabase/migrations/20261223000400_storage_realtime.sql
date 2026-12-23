-- One public bucket. The server re-encodes images before upload, so location data never reaches it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('media', 'media', true, 15728640, array['image/webp','application/pdf']) on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy "administrators upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
create policy "administrators change media" on storage.objects for update to authenticated using (bucket_id = 'media' and (select public.is_admin())) with check (bucket_id = 'media' and (select public.is_admin()));
create policy "administrators remove media" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
create policy "administrators list media" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
-- New contact messages appear in the open admin page. Row Level Security applies to Realtime too.
do $$ begin if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then alter publication supabase_realtime add table public.contact_messages; end if; end $$;
