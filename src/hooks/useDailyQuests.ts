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

  const trackLiveTVVisit = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const quest = quests.find((x) => x.code === 'visit_live_tv');
    if (!quest) return;
    const current = progress.visit_live_tv;
    if (current?.completed) return;

    const { data, error } = await supabase.rpc('record_live_tv_visit');
    if (error) {
      console.error('record_live_tv_visit failed', error);
      return;
    }

    const completed = Boolean((data as any)?.completed || (data as any)?.already_completed);
    const newProgress = Number((data as any)?.progress ?? (completed ? quest.goal : current?.progress ?? 0));
    setProgress((prev) => ({
      ...prev,
      visit_live_tv: {
        quest_code: 'visit_live_tv',
        progress: newProgress,
        goal: quest.goal,
        completed,
      },
    }));

    if (completed && !current?.completed) {
      toast.success(`Quest complete! +${quest.xp_reward} XP`, {
        description: quest.title,
      });
    }
  }, [progress, quests]);

  return { quests, progress, loading, trackLiveTVVisit, refresh: load };
};
