import { useEffect, useState } from "react";
import { Download, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstallAppButton } from "./InstallAppButton";

const DISMISS_KEY = "hallyu.installBanner.dismissedAt";
const DISMISS_DAYS = 7;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true
  );
}

function isInIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export const InstallAppBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || isInIframe()) return;
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    const stillHidden =
      dismissedAt && Date.now() - dismissedAt < DISMISS_DAYS * 86_400_000;
    if (stillHidden) return;

    const t = setTimeout(() => setVisible(true), 2500);
    const onInstalled = () => setVisible(false);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(t);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-md animate-in slide-in-from-bottom-4 fade-in duration-500">
      <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-background/90 backdrop-blur-xl shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.4)]">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex items-center gap-3 p-3 pr-2">
          <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground leading-tight">
              Install Hallyu+
            </p>
            <p className="text-xs text-muted-foreground leading-tight mt-0.5">
              Launch it like a native app — no store required.
            </p>
          </div>
          <InstallAppButton
            variant="default"
            className="h-9 px-3 text-xs rounded-full flex-shrink-0"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-foreground"
            onClick={dismiss}
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
