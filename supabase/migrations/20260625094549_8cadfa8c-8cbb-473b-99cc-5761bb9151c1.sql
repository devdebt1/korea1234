
-- Restrict SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.get_user_email(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_email(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cleanup_empty_watch_party() FROM PUBLIC, anon, authenticated;

-- Restrict public-readable user data tables to authenticated users
DROP POLICY IF EXISTS "Anyone can view user statistics" ON public.user_statistics;
CREATE POLICY "Authenticated users can view statistics"
  ON public.user_statistics FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can view user xp" ON public.user_xp;
CREATE POLICY "Authenticated users can view xp"
  ON public.user_xp FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can view user achievements" ON public.user_achievements;
CREATE POLICY "Authenticated users can view achievements"
  ON public.user_achievements FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can view follows" ON public.user_follows;
CREATE POLICY "Authenticated users can view follows"
  ON public.user_follows FOR SELECT TO authenticated USING (true);

REVOKE SELECT ON public.user_statistics FROM anon;
REVOKE SELECT ON public.user_xp FROM anon;
REVOKE SELECT ON public.user_achievements FROM anon;
REVOKE SELECT ON public.user_follows FROM anon;

-- Grant super_admin to the dev account
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin'::public.app_role FROM auth.users WHERE email = 'kjento.mertens@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;
