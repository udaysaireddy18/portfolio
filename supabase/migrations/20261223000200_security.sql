-- Row Level Security. Default is deny; each policy below opens exactly one path.
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public; grant execute on function public.is_admin() to anon, authenticated, service_role;

create or replace function public.write_audit() returns trigger language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(coalesce(new, old)); begin insert into public.audit_log (actor, action, table_name, row_id) values (auth.uid(), lower(tg_op), tg_table_name, coalesce(r ->> 'id', r ->> 'key')); return coalesce(new, old); end $$;

revoke all on all tables in schema public from anon, authenticated;
do $$ declare t text; begin
  -- Published content: anyone may read, administrators may do everything.
  foreach t in array array['education','skill_categories','skills','interests','projects','project_media','archive_projects','certificates','photo_categories','photos','ai_documents'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "published rows are public" on public.%I for select to anon, authenticated using (published)', t);
    execute format('create policy "administrators manage" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('grant select on public.%I to anon', t); execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function public.write_audit()', t);
  end loop;
  -- Private tables: administrators only.
  foreach t in array array['media_assets','contact_messages','ai_embeddings','ai_conversations','ai_messages','analytics_events','audit_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "administrators manage" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop; end $$;

alter table public.profiles enable row level security; grant select on public.profiles to anon; grant select, insert, update on public.profiles to authenticated;
create policy "profile is public" on public.profiles for select to anon, authenticated using (true);
create policy "administrators insert the profile" on public.profiles for insert to authenticated with check ((select public.is_admin()));
create policy "administrators update the profile" on public.profiles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create trigger audit after insert or update on public.profiles for each row execute function public.write_audit();

alter table public.site_settings enable row level security; grant select on public.site_settings to anon; grant select, insert, update, delete on public.site_settings to authenticated;
create policy "public settings are public" on public.site_settings for select to anon, authenticated using (is_public);
create policy "administrators manage" on public.site_settings for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- An administrator can see that they are one. Nobody can add one through the API.
alter table public.admin_users enable row level security; grant select on public.admin_users to authenticated;
create policy "see your own row" on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
alter table public.rate_limits enable row level security;

grant usage on schema public, extensions to anon, authenticated, service_role; grant all on all tables in schema public to service_role; grant usage, select on all sequences in schema public to service_role, authenticated;
