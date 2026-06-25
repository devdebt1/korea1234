import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type WatchProgressRow = {
  id: string;
  user_id: string;
  tmdb_id: number;
  media_type: "movie" | "tv";
  season: number | null;
  episode: number | null;
  progress_seconds: number;
  duration_seconds: number;
  title: string | null;
  poster_path: string | null;
  updated_at: string;
};

export const useWatchProgress = () => {
  const [items, setItems] = useState<WatchProgressRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("watch_progress")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(20);
    setItems((data as WatchProgressRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const upsert = useCallback(async (input: Omit<WatchProgressRow, "id" | "user_id" | "updated_at">) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("watch_progress").upsert(
      {
        user_id: user.id,
        tmdb_id: input.tmdb_id,
        media_type: input.media_type,
        season: input.season,
        episode: input.episode,
        progress_seconds: Math.floor(input.progress_seconds || 0),
        duration_seconds: Math.floor(input.duration_seconds || 0),
        title: input.title,
        poster_path: input.poster_path,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,tmdb_id,media_type,season,episode" }
    );
  }, []);

  const remove = useCallback(async (id: string) => {
    await supabase.from("watch_progress").delete().eq("id", id);
    setItems((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return { items, loading, refresh, upsert, remove };
};
