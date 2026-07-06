import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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

  const { isIOS, isAndroid } = detectPlatform();

  return (
    <>
      <Button variant={variant} onClick={handleClick} className={className}>
        <Download className="h-4 w-4 mr-2" />
        Install App
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Install Hallyu+
            </DialogTitle>
            <DialogDescription>
              Add Hallyu+ to your home screen to launch it like a native app —
              full-screen, faster, and always one tap away.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-sm">
            {isIOS ? (
              <div className="space-y-2">
                <p className="font-medium text-foreground">On iPhone / iPad (Safari):</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Tap the Share button at the bottom of Safari.</li>
                  <li>Scroll and tap "Add to Home Screen".</li>
                  <li>Tap "Add" in the top-right corner.</li>
                </ol>
              </div>
            ) : isAndroid ? (
              <div className="space-y-2">
                <p className="font-medium text-foreground">On Android (Chrome):</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Tap the menu (three dots) in the top-right.</li>
                  <li>Tap "Install app" or "Add to Home screen".</li>
                  <li>Confirm to install.</li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-medium text-foreground">On Desktop (Chrome, Edge, Brave):</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Click the install icon in the address bar (a small screen with a down arrow).</li>
                  <li>Or open the browser menu and choose "Install Hallyu+".</li>
                  <li>Click "Install" to launch it as an app.</li>
                </ol>
              </div>
            )}
            <p className="text-xs text-muted-foreground pt-2 border-t border-border/50">
              No app store required. Works fully in your browser.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
