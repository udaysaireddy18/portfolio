# Supabase

1. Create a project at supabase.com. A Mumbai region is closest to Andhra Pradesh.
2. Run the migrations and the seed. Either use the CLI:

   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_REF
   npx supabase db push
   ```

   and then paste `supabase/seed/seed.sql` into the SQL editor, or paste each file from `supabase/migrations` into the SQL editor in name order, followed by the seed. Do not run `supabase/local/shim.sql`. It imitates Supabase for tests.
3. Under **Authentication, Sign In / Providers**, turn off new sign-ups. Then add yourself under **Authentication, Users**.
4. Make that user an administrator, in the SQL editor:

   ```sql
   insert into public.admin_users (user_id, note) select id, 'Uday' from auth.users where email = 'YOUR_EMAIL';
   ```

   This cannot be done through the API, by design.
5. Copy the project URL, the publishable key and the secret key into your environment variables, then redeploy.
6. Sign in at `/admin`.

If you connect an AI key, press **Rebuild the index** on the admin overview now and after editing content.

The secret key bypasses every policy. Keep it on the server, never in a variable starting with `NEXT_PUBLIC_`.

## Tables

Content: profiles, education, skill_categories, skills, interests, projects, project_media, archive_projects, certificates, photo_categories, photos. Private: contact_messages, media_assets, site_settings, ai_documents, ai_embeddings, ai_conversations, ai_messages, analytics_events, rate_limits, audit_log, admin_users.
