import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UnlockedAchievement {
  id: string;
  slug: string;
  title: string;
  icon: string;
  xp_reward: number;
}

export const useAchievementChecker = () => {
  // Recomputes stats and grants any newly-earned achievements server-side.
  // Values are authoritative — computed from reviews / comments / watch_progress —
  // so users cannot fabricate progress via direct API calls.
  const checkAndGrantAchievements = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return [];

    const { data, error } = await supabase.rpc('sync_user_stats_and_achievements');
    if (error) {
      console.error('sync_user_stats_and_achievements failed', error);
      return [];
    }

    const unlocked = (((data as any)?.unlocked as UnlockedAchievement[]) || []);
    for (const a of unlocked) {
      toast.success(`${a.icon} Achievement Unlocked: ${a.title}`, {
        description: `+${a.xp_reward} XP earned!`,
        duration: 5000,
      });
    }
    return unlocked;
  }, []);

  // Records a daily login (streak + login XP) via a server-side function.
  const trackActivity = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const { error } = await supabase.rpc('track_daily_activity');
    if (error) {
      console.error('track_daily_activity failed', error);
      return;
    }
    await checkAndGrantAchievements();
  }, [checkAndGrantAchievements]);

  // Recompute stats without granting — same server-side RPC (grants are idempotent).
  const syncStats = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;
    await supabase.rpc('sync_user_stats_and_achievements');
  }, []);

  return { checkAndGrantAchievements, trackActivity, syncStats };
};
