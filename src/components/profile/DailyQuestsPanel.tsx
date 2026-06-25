import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Check, Sparkles } from "lucide-react";
import { useDailyQuests } from "@/hooks/useDailyQuests";

export const DailyQuestsPanel = () => {
  const { quests, progress, loading } = useDailyQuests();

  if (loading) return null;

  return (
    <Card className="bg-card/50 border-border/40 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </div>
        <h2 className="text-base font-semibold">Daily Quests</h2>
        <span className="ml-auto text-xs text-muted-foreground">Resets at 00:00 UTC</span>
      </div>
      <ul className="space-y-3">
        {quests.map((q) => {
          const p = progress[q.code];
          const done = p?.completed ?? false;
          const value = p?.progress ?? 0;
          const pct = Math.min(100, Math.round((value / q.goal) * 100));
          return (
            <li key={q.id} className="rounded-lg border border-border/40 bg-background/40 p-3">
              <div className="flex items-center gap-3">
                <div className="text-xl">{q.icon ?? "✨"}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm truncate">{q.title}</p>
                    <span className={`text-xs ${done ? "text-primary" : "text-muted-foreground"}`}>
                      +{q.xp_reward} XP
                    </span>
                  </div>
                  {q.description && (
                    <p className="text-xs text-muted-foreground truncate">{q.description}</p>
                  )}
                </div>
                {done && (
                  <div className="rounded-full bg-primary/15 text-primary p-1">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
              <div className="mt-2">
                <Progress value={pct} className="h-1.5" />
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {value} / {q.goal}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};
