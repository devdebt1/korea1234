
-- 1. Restrict SELECT on progression tables to the owner only
DROP POLICY IF EXISTS "Authenticated users can view statistics" ON public.user_statistics;
DROP POLICY IF EXISTS "Authenticated users can view achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Authenticated users can view xp" ON public.user_xp;

CREATE POLICY "Users view own statistics"
  ON public.user_statistics FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users view own achievements"
  ON public.user_achievements FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users view own xp"
  ON public.user_xp FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- 2. Remove client-side mutation surfaces (all mutations must go through RPCs below)
DROP POLICY IF EXISTS "Users can insert their own statistics" ON public.user_statistics;
DROP POLICY IF EXISTS "Users can update their own statistics" ON public.user_statistics;
DROP POLICY IF EXISTS "System can grant achievements" ON public.user_achievements;

-- 3. Server-side stat + achievement granting
CREATE OR REPLACE FUNCTION public.sync_user_stats_and_achievements()
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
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
  VALUES (uid, v_movies, v_tv, v_time, v_reviews, v_comments)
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
    WHERE NOT EXISTS (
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
$$;
REVOKE ALL ON FUNCTION public.sync_user_stats_and_achievements() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sync_user_stats_and_achievements() TO authenticated;

-- 4. Server-side daily activity tracking (streak + login XP)
CREATE OR REPLACE FUNCTION public.track_daily_activity()
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'UTC')::date;
  yest date := today - 1;
  existing public.user_xp;
  new_streak int;
  new_longest int;
  new_total int;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO existing FROM public.user_xp WHERE user_id = uid;
  IF existing.user_id IS NULL THEN
    INSERT INTO public.user_xp (user_id, total_xp, level, current_streak, longest_streak, last_activity_date)
    VALUES (uid, 5, 1, 1, 1, today);
  ELSIF existing.last_activity_date = today THEN
    RETURN jsonb_build_object('already_tracked', true);
  ELSE
    new_streak := CASE WHEN existing.last_activity_date = yest THEN COALESCE(existing.current_streak, 0) + 1 ELSE 1 END;
    new_longest := GREATEST(new_streak, COALESCE(existing.longest_streak, 0));
    new_total := COALESCE(existing.total_xp, 0) + 5;
    UPDATE public.user_xp SET
      last_activity_date = today,
      current_streak = new_streak,
      longest_streak = new_longest,
      total_xp = new_total,
      level = GREATEST(1, (new_total / 100) + 1),
      updated_at = now()
    WHERE user_id = uid;
  END IF;
  RETURN jsonb_build_object('ok', true);
END;
$$;
REVOKE ALL ON FUNCTION public.track_daily_activity() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_daily_activity() TO authenticated;

-- 5. Server-side daily quest completion
CREATE OR REPLACE FUNCTION public.complete_daily_quest(_code text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  q public.daily_quests;
  udq public.user_daily_quests;
  today date := (now() AT TIME ZONE 'UTC')::date;
  new_progress int; is_completed boolean; awarded int := 0;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO q FROM public.daily_quests WHERE code = _code AND active = true;
  IF q.id IS NULL THEN RAISE EXCEPTION 'quest not found'; END IF;

  SELECT * INTO udq FROM public.user_daily_quests
    WHERE user_id = uid AND quest_code = _code AND quest_date = today;
  IF udq.completed THEN RETURN jsonb_build_object('already_completed', true); END IF;

  new_progress := LEAST(COALESCE(udq.progress, 0) + 1, q.goal);
  is_completed := new_progress >= q.goal;

  INSERT INTO public.user_daily_quests (user_id, quest_code, progress, goal, completed, quest_date)
  VALUES (uid, _code, new_progress, q.goal, is_completed, today)
  ON CONFLICT (user_id, quest_code, quest_date) DO UPDATE SET
    progress = EXCLUDED.progress,
    completed = EXCLUDED.completed,
    updated_at = now();

  IF is_completed AND (udq.completed IS DISTINCT FROM true) THEN
    awarded := q.xp_reward;
    INSERT INTO public.user_xp (user_id, total_xp, level) VALUES (uid, awarded, 1)
    ON CONFLICT (user_id) DO UPDATE SET
      total_xp = public.user_xp.total_xp + awarded,
      level = GREATEST(1, ((public.user_xp.total_xp + awarded) / 500) + 1),
      updated_at = now();
  END IF;

  RETURN jsonb_build_object('progress', new_progress, 'completed', is_completed, 'xp_awarded', awarded);
END;
$$;
REVOKE ALL ON FUNCTION public.complete_daily_quest(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_daily_quest(text) TO authenticated;

-- 6. Safe public read RPCs for leaderboard + profiles
CREATE OR REPLACE FUNCTION public.get_leaderboard(_mode text DEFAULT 'xp', _limit int DEFAULT 50)
RETURNS TABLE(user_id uuid, total_xp int, level int, current_streak int, display_name text, avatar_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT x.user_id, x.total_xp, x.level, x.current_streak, p.display_name, p.avatar_url
  FROM public.user_xp x
  LEFT JOIN public.profiles p ON p.id = x.user_id
  ORDER BY CASE WHEN _mode = 'streak' THEN x.current_streak ELSE x.total_xp END DESC
  LIMIT LEAST(GREATEST(_limit, 1), 100);
$$;
REVOKE ALL ON FUNCTION public.get_leaderboard(text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(text, int) TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.get_public_user_xp(_user_id uuid)
RETURNS TABLE(user_id uuid, total_xp int, level int, current_streak int, longest_streak int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT user_id, total_xp, level, current_streak, longest_streak
  FROM public.user_xp WHERE user_id = _user_id;
$$;
REVOKE ALL ON FUNCTION public.get_public_user_xp(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_user_xp(uuid) TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.get_public_user_statistics(_user_id uuid)
RETURNS TABLE(user_id uuid, movies_watched int, tv_shows_watched int, reviews_count int, comments_count int)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT user_id, movies_watched, tv_shows_watched, reviews_count, comments_count
  FROM public.user_statistics WHERE user_id = _user_id;
$$;
REVOKE ALL ON FUNCTION public.get_public_user_statistics(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_user_statistics(uuid) TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.get_public_user_achievements(_user_id uuid)
RETURNS TABLE(achievement_id uuid, unlocked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT achievement_id, unlocked_at
  FROM public.user_achievements WHERE user_id = _user_id;
$$;
REVOKE ALL ON FUNCTION public.get_public_user_achievements(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_user_achievements(uuid) TO authenticated, anon;

-- 7. Lock down internal SECURITY DEFINER helpers so signed-in users can't invoke them
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cleanup_empty_watch_party() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_user_email(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.cleanup_empty_watch_party() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_user_email(uuid) TO service_role;
