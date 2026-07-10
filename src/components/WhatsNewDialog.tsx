import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Rocket, Wrench, Sparkles, RefreshCw, Megaphone, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const SEEN_KEY = "hallyu.whatsnew.seen";
const MAX_AGE_DAYS = 30;

const TYPE_META: Record<
  string,
  { label: string; icon: typeof Rocket; color: string }
> = {
  publish: { label: "New Release", icon: Rocket, color: "text-blue-400" },
  fix: { label: "Bug Fix", icon: Wrench, color: "text-amber-400" },
  feature: { label: "New Feature", icon: Sparkles, color: "text-emerald-400" },
  update: { label: "Update", icon: RefreshCw, color: "text-primary" },
};

interface Changelog {
  id: string;
  type: string;
  version: string | null;
  changes: string[];
  created_at: string;
  is_announcement?: boolean;
}

function readSeen(): string[] {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function markSeen(id: string) {
  const seen = readSeen();
  if (!seen.includes(id)) {
    seen.push(id);
    // keep list bounded
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen.slice(-50)));
  }
}

function isInIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export const WhatsNewDialog = () => {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Changelog | null>(null);
  const [ready, setReady] = useState(false);

  // Delay so it doesn't collide with splash / install banner
  useEffect(() => {
    if (isInIframe()) return;
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const { data: entries = [] } = useQuery({
    queryKey: ["whatsnew-entries"],
    enabled: ready,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pending_changelogs")
        .select("id, type, version, changes, created_at, is_announcement")
        .eq("site_visible", true)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return (data || []) as Changelog[];
    },
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!ready || entries.length === 0) return;
    const seen = readSeen();
    const cutoff = Date.now() - MAX_AGE_DAYS * 86_400_000;

    // Announcement takes priority
    const announcement = entries.find(
      (e) => e.is_announcement && !seen.includes(e.id)
    );
    if (announcement) {
      setCurrent(announcement);
      setOpen(true);
      return;
    }

    // Otherwise: newest unseen entry within age window
    const latest = entries.find(
      (e) =>
        !seen.includes(e.id) && new Date(e.created_at).getTime() > cutoff
    );
    if (latest) {
      setCurrent(latest);
      setOpen(true);
    }
  }, [entries, ready]);

  const dismiss = () => {
    if (current) markSeen(current.id);
    setOpen(false);
  };

  if (!current) return null;

  const meta = TYPE_META[current.type] || TYPE_META.update;
  const Icon = meta.icon;
  const dateStr = new Date(current.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) dismiss();
        else setOpen(v);
      }}
    >
      <DialogContent className="max-w-md overflow-hidden p-0 border-primary/30">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent pointer-events-none" />
          <div className="relative p-6 pb-4">
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                  {current.is_announcement ? (
                    <Megaphone className="h-5 w-5 text-primary" />
                  ) : (
                    <Icon className={cn("h-5 w-5", meta.color)} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <DialogTitle className="text-xl font-display">
                    {current.is_announcement ? "Announcement" : "What's New"}
                  </DialogTitle>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {meta.label}
                    </span>
                    {current.version && (
                      <Badge
                        variant="outline"
                        className="text-[10px] h-4 px-1.5"
                      >
                        v{current.version}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      · {dateStr}
                    </span>
                  </div>
                </div>
              </div>
              <DialogDescription className="sr-only">
                Latest updates to Hallyu+
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <ul className="space-y-2">
            {(current.changes || []).map((change, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="flex-shrink-0 h-5 w-5 rounded-full bg-primary/15 border border-primary/30 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="text-foreground/90 leading-relaxed">
                  {change}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 pt-2">
            <Button asChild variant="ghost" className="flex-1" onClick={dismiss}>
              <Link to="/changelog">
                Full changelog
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
            <Button onClick={dismiss} className="flex-1">
              Got it
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
