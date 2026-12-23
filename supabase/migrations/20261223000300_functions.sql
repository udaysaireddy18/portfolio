-- Functions called by the server with the secret key, or by a signed-in administrator.
create or replace function public.bump_rate(p_key text, p_max int, p_seconds int) returns boolean language plpgsql security definer set search_path = '' as $$
declare n int; begin
  insert into public.rate_limits as r (key, hits, resets_at) values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set hits = case when r.resets_at < now() then 1 else r.hits + 1 end, resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end returning hits into n;
  if random() < 0.01 then delete from public.rate_limits where resets_at < now() - interval '1 day'; end if;
  return n <= p_max; end $$;

create or replace function public.match_embeddings(p_query extensions.vector(768), p_count int default 6) returns table (chunk_id text, title text, section text, href text, content text, similarity double precision)
language sql stable security definer set search_path = '' as $$ select e.chunk_id, e.title, e.section, e.href, e.content, 1 - (e.embedding operator(extensions.<=>) p_query) from public.ai_embeddings e order by e.embedding operator(extensions.<=>) p_query limit least(greatest(p_count, 1), 20) $$;

create or replace function public.replace_embeddings(p_rows jsonb) returns int language plpgsql set search_path = '' as $$
declare n int; begin delete from public.ai_embeddings where true;
  insert into public.ai_embeddings (chunk_id, title, section, href, content, embedding) select r ->> 'chunk_id', r ->> 'title', r ->> 'section', r ->> 'href', r ->> 'content', (r ->> 'embedding')::extensions.vector from jsonb_array_elements(p_rows) r; get diagnostics n = row_count; return n; end $$;

create or replace function public.save_turn(p_conversation uuid, p_question text, p_answer text) returns void language plpgsql security definer set search_path = '' as $$ begin
  insert into public.ai_conversations (id) values (p_conversation) on conflict do nothing;
  insert into public.ai_messages (conversation_id, role, body) values (p_conversation, 'user', left(p_question, 1000)), (p_conversation, 'assistant', left(p_answer, 6000)); end $$;

-- Moves rows of one content table into the given order. The table name is checked against a fixed list.
create or replace function public.reorder_rows(p_table text, p_ids text[]) returns void language plpgsql set search_path = '' as $$ begin
  if p_table <> all (array['education','skill_categories','skills','interests','projects','project_media','archive_projects','certificates','photo_categories','photos','ai_documents']) then raise exception 'This table cannot be reordered'; end if;
  execute format('update public.%I t set position = o.n from unnest($1) with ordinality as o(id, n) where t.id = o.id', p_table) using p_ids; end $$;

create or replace function public.analytics_summary(p_days int default 30) returns jsonb language sql stable set search_path = '' as $$
  with e as (select * from public.analytics_events where created_at > now() - make_interval(days => least(greatest(p_days, 1), 365)))
  select jsonb_build_object('views', (select count(*) from e), 'visitors', (select count(distinct visitor) from e),
    'pages', coalesce((select jsonb_agg(x) from (select path, count(*) as views, count(distinct visitor) as visitors from e group by path order by 2 desc limit 15) x), '[]'),
    'days', coalesce((select jsonb_agg(x) from (select to_char(created_at, 'YYYY-MM-DD') as day, count(*) as views from e group by 1 order by 1) x), '[]'),
    'devices', coalesce((select jsonb_agg(x) from (select device, count(*) as views from e group by 1 order by 2 desc) x), '[]'),
    'referrers', coalesce((select jsonb_agg(x) from (select referrer, count(*) as views from e where referrer is not null group by 1 order by 2 desc limit 10) x), '[]')) $$;

-- Functions are executable by everyone unless revoked.
revoke all on function public.bump_rate(text, int, int), public.match_embeddings(extensions.vector, int), public.replace_embeddings(jsonb), public.save_turn(uuid, text, text), public.reorder_rows(text, text[]), public.analytics_summary(int), public.write_audit(), public.touch_updated_at() from public, anon, authenticated;
grant execute on function public.bump_rate(text, int, int), public.match_embeddings(extensions.vector, int), public.replace_embeddings(jsonb), public.save_turn(uuid, text, text) to service_role;
grant execute on function public.replace_embeddings(jsonb), public.reorder_rows(text, text[]), public.analytics_summary(int) to authenticated;

create or replace function public.track_visit(p_path text, p_visitor text, p_referrer text, p_device text) returns void language sql security definer set search_path = '' as $$ insert into public.analytics_events (path, visitor, referrer, device) values (p_path, p_visitor, p_referrer, p_device) $$;
revoke all on function public.track_visit(text, text, text, text) from public, anon, authenticated; grant execute on function public.track_visit(text, text, text, text) to service_role;
