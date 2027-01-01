-- Role checks: callers may check only themselves; trusted service-role backend calls remain supported.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT (
    _user_id = (select auth.uid())
    OR (select auth.role()) = 'service_role'
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.user_bans b
    WHERE b.user_id = _user_id
      AND (
        b.is_permanent = true
        OR b.expires_at IS NULL
        OR b.expires_at > now()
      )
  )
  AND EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
  );
$function$;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

-- Achievement definitions are system-managed, not administrator-created rewards.
DROP POLICY IF EXISTS "Admins can insert achievements" ON public.achievements;
DROP POLICY IF EXISTS "Admins can update achievements" ON public.achievements;
DROP POLICY IF EXISTS "Admins can delete achievements" ON public.achievements;

-- Public comments expose only entries intentionally marked visible.
ALTER TABLE public.comments
  ADD COLUMN IF NOT EXISTS is_visible boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "Anyone can view comments" ON public.comments;

CREATE POLICY "Public can view visible comments"
  ON public.comments FOR SELECT TO anon
  USING (is_visible = true);

CREATE POLICY "Users can view comments"
  ON public.comments FOR SELECT TO authenticated
  USING (
    is_visible = true
    OR user_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'admin'::app_role))
  );

-- Clients may read their quest progress but cannot write or reset it.
DROP POLICY IF EXISTS "udq_owner_all" ON public.user_daily_quests;
REVOKE INSERT, UPDATE, DELETE ON public.user_daily_quests FROM PUBLIC, anon, authenticated;

CREATE POLICY "Users can view own daily quest progress"
  ON public.user_daily_quests FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

-- Internal quest progression is callable only by trusted triggers and functions.
CREATE OR REPLACE FUNCTION public.progress_daily_quest(_user_id uuid, _code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  q public.daily_quests;
  udq public.user_daily_quests;
  today date := (now() AT TIME ZONE 'UTC')::date;
  new_progress int;
  is_completed boolean;
  awarded int := 0;
BEGIN
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'user required';
  END IF;

  SELECT * INTO q
  FROM public.daily_quests
  WHERE code = _code AND active = true;

  IF q.id IS NULL THEN
    RETURN jsonb_build_object('ignored', true);
  END IF;

  SELECT * INTO udq
  FROM public.user_daily_quests
  WHERE user_id = _user_id AND quest_code = _code AND quest_date = today;

  IF udq.completed THEN
    RETURN jsonb_build_object('already_completed', true);
  END IF;

  new_progress := LEAST(COALESCE(udq.progress, 0) + 1, q.goal);
  is_completed := new_progress >= q.goal;

  INSERT INTO public.user_daily_quests (user_id, quest_code, progress, goal, completed, quest_date)
  VALUES (_user_id, _code, new_progress, q.goal, is_completed, today)
  ON CONFLICT (user_id, quest_code, quest_date) DO UPDATE SET
    progress = EXCLUDED.progress,
    completed = EXCLUDED.completed,
    updated_at = now();

  IF is_completed AND (udq.completed IS DISTINCT FROM true) THEN
    awarded := q.xp_reward;
    INSERT INTO public.user_xp (user_id, total_xp, level)
    VALUES (_user_id, awarded, 1)
    ON CONFLICT (user_id) DO UPDATE SET
      total_xp = public.user_xp.total_xp + awarded,
      level = GREATEST(1, ((public.user_xp.total_xp + awarded) / 500) + 1),
      updated_at = now();
  END IF;

  RETURN jsonb_build_object(
    'progress', new_progress,
    'goal', q.goal,
    'completed', is_completed,
    'xp_awarded', awarded
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.progress_daily_quest(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.progress_daily_quest(uuid, text) TO service_role;

-- A Live TV page visit records this specific quest; arbitrary quest codes are not accepted.
CREATE OR REPLACE FUNCTION public.record_live_tv_visit()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  RETURN public.progress_daily_quest(uid, 'visit_live_tv');
END;
$function$;

REVOKE ALL ON FUNCTION public.record_live_tv_visit() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_live_tv_visit() TO authenticated;

-- Favorite and reaction quests progress only when the corresponding real row is created.
CREATE OR REPLACE FUNCTION public.award_favorite_daily_quest()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.progress_daily_quest(NEW.user_id, 'add_favorite');
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.award_reaction_daily_quest()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.progress_daily_quest(NEW.user_id, 'leave_reaction');
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.award_favorite_daily_quest() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.award_reaction_daily_quest() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_favorite_daily_quest ON public.user_favorites;
CREATE TRIGGER on_favorite_daily_quest
  AFTER INSERT ON public.user_favorites
  FOR EACH ROW EXECUTE FUNCTION public.award_favorite_daily_quest();

DROP TRIGGER IF EXISTS on_reaction_daily_quest ON public.comment_reactions;
CREATE TRIGGER on_reaction_daily_quest
  AFTER INSERT ON public.comment_reactions
  FOR EACH ROW EXECUTE FUNCTION public.award_reaction_daily_quest();

-- The former generic quest endpoint is no longer available to browser clients.
REVOKE ALL ON FUNCTION public.complete_daily_quest(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.complete_daily_quest(text) TO service_role;

-- Admins cannot reset the published flag to send a changelog again.
REVOKE UPDATE ON public.pending_changelogs FROM PUBLIC, anon, authenticated;
GRANT UPDATE (site_visible, is_announcement) ON public.pending_changelogs TO authenticated;

-- Watch-history counts remain statistics, but cannot generate achievements or XP.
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
      AND ac.requirement_type NOT IN ('movies_watched', 'tv_watched')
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