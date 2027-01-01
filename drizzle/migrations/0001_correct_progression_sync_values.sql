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