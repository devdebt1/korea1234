import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  airDate?: string | null;
  episodeNumber?: number;
  seasonNumber?: number;
  name?: string;
  className?: string;
}

function diff(target: number) {
  const now = Date.now();
  const ms = Math.max(0, target - now);
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return { d, h, m, s, done: ms === 0 };
}

export const EpisodeCountdown = ({ airDate, episodeNumber, seasonNumber, name, className }: Props) => {
  const target = airDate ? new Date(airDate).getTime() : null;
  const [t, setT] = useState(() => (target ? diff(target) : null));

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!airDate || !target || !t) return null;

  const label = seasonNumber != null && episodeNumber != null
    ? `S${seasonNumber} · E${episodeNumber}${name ? ` — ${name}` : ""}`
    : "Next Episode";

  return (
    <div
      className={cn(
        "rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-card/40 p-4 backdrop-blur-sm",
        "shadow-[0_0_24px_hsl(var(--primary)/0.15)]",
        className,
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock className="h-4 w-4 text-primary" />
        <p className="text-xs uppercase tracking-wider font-semibold text-primary/80">Next Episode</p>
      </div>
      <p className="text-sm font-medium mb-3 line-clamp-1">{label}</p>
      {t.done ? (
        <p className="text-sm text-primary font-semibold">Available now</p>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {[
            { v: t.d, l: "Days" },
            { v: t.h, l: "Hrs" },
            { v: t.m, l: "Min" },
            { v: t.s, l: "Sec" },
          ].map((x) => (
            <div key={x.l} className="rounded-lg bg-background/60 border border-border/40 py-2 text-center">
              <p className="text-xl font-bold font-display tabular-nums">{String(x.v).padStart(2, "0")}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{x.l}</p>
            </div>
          ))}
        </div>
      )}
      <p className="text-[11px] text-muted-foreground mt-2">
        Airs {new Date(airDate).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
      </p>
    </div>
  );
};
