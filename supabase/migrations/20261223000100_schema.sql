-- THE FIFTH DIMENSION: tables. Public content is readable when published; every write needs an administrator.
create schema if not exists extensions;
create extension if not exists vector with schema extensions;

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;

create table public.admin_users (user_id uuid primary key references auth.users (id) on delete cascade, note text, created_at timestamptz not null default now());

create table public.profiles (
  id text primary key default 'owner' check (id = 'owner'), full_name text not null, display_name text not null, roles text[] not null default '{}', tagline text[] not null default '{}',
  intro text not null, ambitions text not null default '', photography_interest text not null default '', location text not null default '', email text not null,
  github text not null default '', linkedin text not null default '', portrait_url text, resume_url text, currently_learning text, updated_at timestamptz not null default now());

create table public.education (id text primary key default gen_random_uuid()::text, degree text not null, field text not null, institution text not null, period text not null, status text not null check (status in ('current','completed')),
  summary text not null default '', details text[] not null default '{}', image_url text, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());

create table public.skill_categories (id text primary key default gen_random_uuid()::text, name text not null, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());
create table public.skills (id text primary key default gen_random_uuid()::text, category_id text not null references public.skill_categories (id) on delete cascade, name text not null, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now(), unique (category_id, name));
create table public.interests (id text primary key default gen_random_uuid()::text, name text not null unique, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());

create table public.projects (id text primary key default gen_random_uuid()::text, slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), title text not null,
  status text not null check (status in ('Completed','In Development','Prototype','Concept')), status_note text not null default '', featured boolean not null default false,
  summary text not null, problem text not null default '', solution text not null default '', contribution text not null default '', stack text[] not null default '{}',
  architecture jsonb not null default '{"nodes":[],"edges":[]}' check (jsonb_typeof(architecture -> 'nodes') = 'array' and jsonb_typeof(architecture -> 'edges') = 'array'),
  database jsonb not null default '[]' check (jsonb_typeof(database) = 'array'), challenges jsonb not null default '[]' check (jsonb_typeof(challenges) = 'array'),
  lessons text[] not null default '{}', future text[] not null default '{}', github text, demo text,
  experience text check (experience in ('sharex','campus','saferoad','matrix','bank','finance')), experience_note text not null default '', position int not null default 0, published boolean not null default false, updated_at timestamptz not null default now());
create table public.project_media (id text primary key default gen_random_uuid()::text, project_id text not null references public.projects (id) on delete cascade, url text not null, alt text not null check (length(alt) > 0), position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());
create table public.archive_projects (id text primary key default gen_random_uuid()::text, title text not null, summary text not null, stack text[] not null default '{}', github text not null default '', demo text, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());

create table public.certificates (id text primary key default gen_random_uuid()::text, title text not null, issuer text not null, via text, issued_on date, image_url text, pdf_url text, verify_url text, position int not null default 0, published boolean not null default false, updated_at timestamptz not null default now());

create table public.photo_categories (id text primary key default gen_random_uuid()::text, name text not null unique, position int not null default 0, published boolean not null default true, updated_at timestamptz not null default now());
create table public.photos (id text primary key default gen_random_uuid()::text, category_id text not null references public.photo_categories (id) on delete restrict, title text not null, url text not null, edited_from_url text, alt text not null check (length(alt) > 0),
  width int not null check (width > 0), height int not null check (height > 0), is_sample boolean not null default false, exif jsonb, position int not null default 0, published boolean not null default false, updated_at timestamptz not null default now(),
  constraint exif_has_no_location check (exif is null or not (exif::text ~* '(gps|latitude|longitude)')));

create table public.media_assets (id uuid primary key default gen_random_uuid(), path text not null unique, url text not null, kind text not null check (kind in ('image','pdf')), bytes int not null, width int, height int, exif jsonb, created_at timestamptz not null default now());
create table public.site_settings (key text primary key, value jsonb not null, is_public boolean not null default false, updated_at timestamptz not null default now());

create table public.contact_messages (id uuid primary key default gen_random_uuid(), name text not null check (length(name) <= 100), email text not null check (length(email) <= 200), subject text not null check (length(subject) <= 150), message text not null check (length(message) <= 4000), status text not null default 'new' check (status in ('new','read','replied','spam')), created_at timestamptz not null default now());

create table public.ai_documents (id text primary key default gen_random_uuid()::text, title text not null, body text not null check (length(body) <= 20000), position int not null default 0, published boolean not null default false, updated_at timestamptz not null default now());
create table public.ai_embeddings (chunk_id text primary key, title text not null, section text not null, href text not null, content text not null, embedding extensions.vector(768) not null, created_at timestamptz not null default now());
create index ai_embeddings_hnsw on public.ai_embeddings using hnsw (embedding extensions.vector_cosine_ops);

-- Conversations are written only when a visitor has switched storage on. They hold no address or account.
create table public.ai_conversations (id uuid primary key, consented_at timestamptz not null default now(), created_at timestamptz not null default now());
create table public.ai_messages (id bigint generated always as identity primary key, conversation_id uuid not null references public.ai_conversations (id) on delete cascade, role text not null check (role in ('user','assistant')), body text not null, created_at timestamptz not null default now());
create index ai_messages_conversation on public.ai_messages (conversation_id, id);

create table public.analytics_events (id bigint generated always as identity primary key, path text not null check (length(path) <= 200), visitor text not null, referrer text, device text not null check (device in ('desktop','mobile','tablet')), created_at timestamptz not null default now());
create index analytics_events_created on public.analytics_events (created_at desc);
create table public.rate_limits (key text primary key, hits int not null, resets_at timestamptz not null);
create table public.audit_log (id bigint generated always as identity primary key, actor uuid, action text not null, table_name text not null, row_id text, at timestamptz not null default now());

create index skills_category on public.skills (category_id, position); create index project_media_project on public.project_media (project_id, position); create index photos_category on public.photos (category_id, position); create index messages_status on public.contact_messages (status, created_at desc);

do $$ declare t text; begin
  foreach t in array array['profiles','education','skill_categories','skills','interests','projects','project_media','archive_projects','certificates','photo_categories','photos','site_settings','ai_documents'] loop
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t); end loop; end $$;
