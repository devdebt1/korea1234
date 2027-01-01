-- Achievements: expose only active catalog entries publicly.
ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "Anyone can view achievements" ON public.achievements;
DROP POLICY IF EXISTS "Admins can manage achievements" ON public.achievements;

CREATE POLICY "Public can view active achievements"
  ON public.achievements FOR SELECT TO anon
  USING (is_active = true);

CREATE POLICY "Users can view achievements"
  ON public.achievements FOR SELECT TO authenticated
  USING (
    is_active = true
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
  );

CREATE POLICY "Admins can insert achievements"
  ON public.achievements FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));

CREATE POLICY "Admins can update achievements"
  ON public.achievements FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));

CREATE POLICY "Admins can delete achievements"
  ON public.achievements FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));

-- Daily quests: expose only active quests publicly; admins retain full management.
DROP POLICY IF EXISTS "dq_read_all" ON public.daily_quests;
DROP POLICY IF EXISTS "dq_admin_write" ON public.daily_quests;

CREATE POLICY "Public can view active daily quests"
  ON public.daily_quests FOR SELECT TO anon
  USING (active = true);

CREATE POLICY "Users can view daily quests"
  ON public.daily_quests FOR SELECT TO authenticated
  USING (
    active = true
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
  );

CREATE POLICY "Admins can insert daily quests"
  ON public.daily_quests FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));

CREATE POLICY "Admins can update daily quests"
  ON public.daily_quests FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::app_role)));

CREATE POLICY "Admins can delete daily quests"
  ON public.daily_quests FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::app_role)));

-- Comment reactions: users can read only their own reaction rows.
DROP POLICY IF EXISTS "cr_read_all" ON public.comment_reactions;
REVOKE SELECT ON public.comment_reactions FROM anon;

CREATE POLICY "Users can view own comment reactions"
  ON public.comment_reactions FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

-- Follows: only the follower or followed user can read a relationship row.
DROP POLICY IF EXISTS "Authenticated users can view follows" ON public.user_follows;

CREATE POLICY "Users can view own follow relationships"
  ON public.user_follows FOR SELECT TO authenticated
  USING (
    follower_id = (select auth.uid())
    OR following_id = (select auth.uid())
  );

CREATE INDEX IF NOT EXISTS user_follows_follower_id_idx
  ON public.user_follows (follower_id);
CREATE INDEX IF NOT EXISTS user_follows_following_id_idx
  ON public.user_follows (following_id);

-- Public counts preserve profile follower statistics without exposing the social graph.
CREATE OR REPLACE FUNCTION public.get_public_follow_counts(_user_id uuid)
RETURNS TABLE(user_id uuid, followers_count integer, following_count integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT
    _user_id,
    (SELECT count(*)::integer FROM public.user_follows WHERE following_id = _user_id),
    (SELECT count(*)::integer FROM public.user_follows WHERE follower_id = _user_id);
$function$;

REVOKE ALL ON FUNCTION public.get_public_follow_counts(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_follow_counts(uuid) TO anon, authenticated;

-- Inactive achievements must not be awarded by the progression sync.
CREATE OR REPLACE FUNCTION public.sync_user_stats_and_achievements()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
  v_reviews int; v_comments int;
  v_movies int; v_tv int; v_time int;
  v_watchlist int; v_parties int;
  v_streak int;
  a record; unlocked jsonb := '[]'::jsonb;
  v_xp_earned int := 0;
  current_value int;
  metrics jsonb;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;

  SELECT count(*) INTO v_reviews FROM public.reviews WHERE user_id = uid;
  SELECT count(*) INTO v_comments FROM public.comments WHERE user_id = uid;
  SELECT
    COALESCE(count(DISTINCT tmdb_id) FILTER (WHERE media_type = 'movie'), 0),
    COALESCE(count(DISTINCT tmdb_id) FILTER (WHERE media_type = 'tv'), 0),
    COALESCE(SUM(progress_seconds), 0)::int
  INTO v_movies, v_tv, v_time
  FROM public.watch_progress WHERE user_id = uid;
  SELECT count(*) INTO v_watchlist FROM public.watchlists WHERE user_id = uid;
  SELECT count(*) INTO v_parties FROM public.watch_parties WHERE host_id = uid;

  INSERT INTO public.user_statistics (user_id, movies_watched, tv_shows_watched, total_watch_time, reviews_count, comments_count)
  VALUES (uid, v_reviews, v_movies, v_tv, v_time, v_reviews, v_comments)
  ON CONFLICT (user_id) DO UPDATE SET
    movies_watched = EXCLUDED.movies_watched,
    tv_shows_watched = EXCLUDED.tv_shows_watched,
    total_watch_time = EXCLUDED.total_watch_time,
    reviews_count = EXCLUDED.reviews_count,
    comments_count = EXCLUDED.comments_count,
    updated_at = now();

  SELECT COALESCE(current_streak, 0) INTO v_streak FROM public.user_xp WHERE user_id = uid;

  metrics := jsonb_build_object(
    'movies_watched', v_movies,
    'tv_watched', v_tv,
    'reviews_count', v_reviews,
    'comments_count', v_comments,
    'streak', COALESCE(v_streak, 0),
    'watchlist_count', v_watchlist,
    'parties_hosted', v_parties
  );

  FOR a IN
    SELECT ac.* FROM public.achievements ac
    WHERE ac.is_active = true
      AND NOT EXISTS (
        SELECT 1 FROM public.user_achievements ua
        WHERE ua.user_id = uid AND ua.achievement_id = ac.id
      )
  LOOP
    current_value := COALESCE((metrics ->> a.requirement_type)::int, 0);
    IF current_value >= a.requirement_value THEN
      INSERT INTO public.user_achievements (user_id, achievement_id)
      VALUES (uid, a.id)
      ON CONFLICT DO NOTHING;
      v_xp_earned := v_xp_earned + a.xp_reward;
      unlocked := unlocked || jsonb_build_object(
        'id', a.id, 'slug', a.slug, 'title', a.title,
        'icon', a.icon, 'xp_reward', a.xp_reward
      );
    END IF;
  END LOOP;

  IF v_xp_earned > 0 THEN
    INSERT INTO public.user_xp (user_id, total_xp, level)
    VALUES (uid, v_xp_earned, GREATEST(1, (v_xp_earned / 100) + 1))
    ON CONFLICT (user_id) DO UPDATE SET
      total_xp = public.user_xp.total_xp + v_xp_earned,
      level = GREATEST(1, ((public.user_xp.total_xp + v_xp_earned) / 100) + 1),
      updated_at = now();
  END IF;

  RETURN jsonb_build_object('unlocked', unlocked, 'xp_earned', v_xp_earned);
END;
$function$;

REVOKE ALL ON FUNCTION public.sync_user_stats_and_achievements() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_user_stats_and_achievements() TO authenticated;