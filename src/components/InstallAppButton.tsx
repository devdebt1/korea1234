import { useEffect, useState } from "react";
import { Download, Smartphone, Check, Copy, Apple, Chrome, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function detectPlatform() {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
  const isAndroid = /Android/.test(ua);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true;
  return { isIOS, isAndroid, isStandalone };
}

export const InstallAppButton = ({
  variant = "default",
  className,
}: {
  variant?: "default" | "outline" | "ghost" | "secondary";
  className?: string;
}) => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const { isStandalone } = detectPlatform();
    if (isStandalone) setInstalled(true);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const installedHandler = () => {
      setInstalled(true);
      setDeferred(null);
      toast.success("Hallyu+ installed! Launch it from your home screen.");
    };
    window.addEventListener("appinstalled", installedHandler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  if (installed) return null;

  const handleClick = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setDeferred(null);
      return;
    }
    setOpen(true);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      toast.success("Link copied — open it on your phone to install.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const { isIOS, isAndroid } = detectPlatform();

  const platforms = [
    {
      id: "ios",
      label: "iPhone / iPad",
      icon: Apple,
      active: isIOS,
      steps: [
        "Open this page in Safari.",
        "Tap the Share button at the bottom.",
        "Choose \"Add to Home Screen\".",
        "Tap \"Add\" in the top-right corner.",
      ],
    },
    {
      id: "android",
      label: "Android",
      icon: Chrome,
      active: isAndroid,
      steps: [
        "Open this page in Chrome.",
        "Tap the menu (three dots) in the top-right.",
        "Choose \"Install app\" or \"Add to Home screen\".",
        "Confirm to install.",
      ],
    },
    {
      id: "desktop",
      label: "Desktop",
      icon: Monitor,
      active: !isIOS && !isAndroid,
      steps: [
        "Click the install icon in the address bar.",
        "Or open the browser menu.",
        "Choose \"Install Hallyu+\".",
        "Launch it like any other app.",
      ],
    },
  ];

  const [tab, setTab] = useState(
    isIOS ? "ios" : isAndroid ? "android" : "desktop",
  );

  return (
    <>
      <Button variant={variant} onClick={handleClick} className={className}>
        <Download className="h-4 w-4 mr-2" />
        Install App
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md overflow-hidden p-0">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent pointer-events-none" />
            <div className="relative p-6 pb-4">
              <DialogHeader>
                <div className="flex items-center gap-3 mb-1">
                  <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                    <Smartphone className="h-5 w-5 text-primary" />
                  </div>
                  <DialogTitle className="text-xl">Install Hallyu+</DialogTitle>
                </div>
                <DialogDescription className="text-sm">
                  Add Hallyu+ to your home screen — full-screen, faster, and always one tap away. No app store required.
                </DialogDescription>
              </DialogHeader>
            </div>
          </div>

          <div className="px-6 pb-6 space-y-4">
            <div className="flex gap-1 p-1 rounded-full bg-muted/50 border border-border/50">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setTab(p.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    tab === p.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <p.icon className="h-3.5 w-3.5" />
                  {p.label}
                </button>
              ))}
            </div>

            {platforms
              .filter((p) => p.id === tab)
              .map((p) => (
                <ol key={p.id} className="space-y-2">
                  {p.steps.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/15 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="text-foreground/90 pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              ))}

            <div className="pt-3 border-t border-border/50 space-y-2">
              <p className="text-xs text-muted-foreground">
                Installing on another device? Share the link:
              </p>
              <Button
                variant="outline"
                onClick={copyLink}
                className="w-full justify-between font-mono text-xs h-10"
              >
                <span className="truncate">{window.location.origin}</span>
                {copied ? (
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                ) : (
                  <Copy className="h-4 w-4 flex-shrink-0" />
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
