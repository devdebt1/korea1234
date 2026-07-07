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

    // Server-side function validates the quest, increments progress, and awards XP.
    // Client can no longer fabricate quest completion or XP.
    let remaining = Math.max(1, increment);
    let lastResp: any = null;
    while (remaining > 0) {
      const { data, error } = await supabase.rpc('complete_daily_quest', { _code: code });
      if (error) {
        console.error('complete_daily_quest failed', error);
        break;
      }
      lastResp = data;
      if ((data as any)?.already_completed || (data as any)?.completed) break;
      remaining -= 1;
    }

    const newProgress = Math.min((current?.progress ?? 0) + increment, quest.goal);
    const completed = Boolean((lastResp as any)?.completed) || newProgress >= quest.goal;

    setProgress((prev) => ({
      ...prev,
      [code]: { quest_code: code, progress: newProgress, goal: quest.goal, completed },
    }));

    if (completed && !current?.completed) {
      toast.success(`Quest complete! +${quest.xp_reward} XP`, {
        description: quest.title,
      });
    }
  }, [progress, quests]);

  return { quests, progress, loading, trackProgress, refresh: load };
};
