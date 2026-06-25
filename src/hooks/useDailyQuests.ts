import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type DailyQuest = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  goal: number;
  xp_reward: number;
  icon: string | null;
};

export type UserQuestProgress = {
  quest_code: string;
  progress: number;
  goal: number;
  completed: boolean;
};

const todayUTC = () => new Date().toISOString().slice(0, 10);

export const useDailyQuests = () => {
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [progress, setProgress] = useState<Record<string, UserQuestProgress>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data: q } = await supabase.from("daily_quests").select("*").eq("active", true);
    setQuests((q as DailyQuest[]) ?? []);
    if (user) {
      const { data: p } = await supabase
        .from("user_daily_quests")
        .select("quest_code,progress,goal,completed")
        .eq("user_id", user.id)
        .eq("quest_date", todayUTC());
      const map: Record<string, UserQuestProgress> = {};
      (p ?? []).forEach((r: any) => { map[r.quest_code] = r; });
      setProgress(map);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const trackProgress = useCallback(async (code: string, increment = 1) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const quest = quests.find((x) => x.code === code);
    if (!quest) return;
    const current = progress[code];
    if (current?.completed) return;

    const newProgress = Math.min((current?.progress ?? 0) + increment, quest.goal);
    const completed = newProgress >= quest.goal;

    await supabase.from("user_daily_quests").upsert(
      {
        user_id: user.id,
        quest_code: code,
        progress: newProgress,
        goal: quest.goal,
        completed,
        quest_date: todayUTC(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,quest_code,quest_date" }
    );

    setProgress((prev) => ({
      ...prev,
      [code]: { quest_code: code, progress: newProgress, goal: quest.goal, completed },
    }));

    if (completed && !current?.completed) {
      // award XP
      const { data: xpRow } = await supabase
        .from("user_xp")
        .select("xp, level")
        .eq("user_id", user.id)
        .maybeSingle();
      const currentXp = (xpRow?.xp as number) ?? 0;
      const currentLevel = (xpRow?.level as number) ?? 1;
      const newXp = currentXp + quest.xp_reward;
      const newLevel = Math.max(currentLevel, Math.floor(newXp / 500) + 1);
      await supabase.from("user_xp").upsert(
        { user_id: user.id, xp: newXp, level: newLevel, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
      toast.success(`Quest complete! +${quest.xp_reward} XP`, {
        description: quest.title,
      });
    }
  }, [progress, quests]);

  return { quests, progress, loading, trackProgress, refresh: load };
};
