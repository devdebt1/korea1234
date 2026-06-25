
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS accent_color text DEFAULT '312 92% 62%',
  ADD COLUMN IF NOT EXISTS banner_url text,
  ADD COLUMN IF NOT EXISTS bio text;

CREATE TABLE IF NOT EXISTS public.watch_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tmdb_id integer NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('movie','tv')),
  season integer,
  episode integer,
  progress_seconds integer NOT NULL DEFAULT 0,
  duration_seconds integer NOT NULL DEFAULT 0,
  title text,
  poster_path text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, tmdb_id, media_type, season, episode)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watch_progress TO authenticated;
GRANT ALL ON public.watch_progress TO service_role;
ALTER TABLE public.watch_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wp_owner_all" ON public.watch_progress FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.comment_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comment_id uuid NOT NULL REFERENCES public.comments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(comment_id, user_id, emoji)
);
GRANT SELECT ON public.comment_reactions TO anon;
GRANT SELECT, INSERT, DELETE ON public.comment_reactions TO authenticated;
GRANT ALL ON public.comment_reactions TO service_role;
ALTER TABLE public.comment_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cr_read_all" ON public.comment_reactions FOR SELECT USING (true);
CREATE POLICY "cr_insert_own" ON public.comment_reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cr_delete_own" ON public.comment_reactions FOR DELETE
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.daily_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  title text NOT NULL,
  description text,
  goal integer NOT NULL DEFAULT 1,
  xp_reward integer NOT NULL DEFAULT 50,
  icon text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.daily_quests TO anon, authenticated;
GRANT ALL ON public.daily_quests TO service_role;
ALTER TABLE public.daily_quests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "dq_read_all" ON public.daily_quests FOR SELECT USING (true);
CREATE POLICY "dq_admin_write" ON public.daily_quests FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE IF NOT EXISTS public.user_daily_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quest_code text NOT NULL,
  progress integer NOT NULL DEFAULT 0,
  goal integer NOT NULL DEFAULT 1,
  completed boolean NOT NULL DEFAULT false,
  quest_date date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, quest_code, quest_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_daily_quests TO authenticated;
GRANT ALL ON public.user_daily_quests TO service_role;
ALTER TABLE public.user_daily_quests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "udq_owner_all" ON public.user_daily_quests FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

INSERT INTO public.daily_quests (code, title, description, goal, xp_reward, icon) VALUES
  ('watch_episode', 'Watch an episode', 'Stream any episode or movie today', 1, 50, '📺'),
  ('add_favorite', 'Add a favorite', 'Heart any title to add it to your list', 1, 30, '❤️'),
  ('leave_reaction', 'React to a comment', 'Drop an emoji on someone''s comment', 1, 25, '😄'),
  ('visit_live_tv', 'Tune in to Live TV', 'Open the Live TV hub', 1, 20, '📡')
ON CONFLICT (code) DO NOTHING;

DO $$
BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.user_achievements; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.user_xp; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.comment_reactions; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;
