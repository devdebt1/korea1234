import { useState } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Radio, Calendar, MapPin, Tv, RefreshCw } from "lucide-react";

// Eurosport live stream mirrors. If one breaks, switch to another.
const STREAMS = [
  { name: "Eurosport 1 — Stream 1", url: "https://embedsports.top/embed/alpha/eurosport-1/1" },
  { name: "Eurosport 1 — Stream 2", url: "https://sportsurge.club/embed/eurosport1" },
  { name: "Eurosport 2 — Stream 1", url: "https://embedsports.top/embed/alpha/eurosport-2/1" },
  { name: "Discovery+ / Eurosport HD", url: "https://www.thedaddy.click/embed/stream-44.php" },
];

const Discontinued = () => {
  const [streamIdx, setStreamIdx] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const stream = STREAMS[streamIdx];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/30 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="md" />
            <Badge variant="destructive" className="gap-1 animate-pulse">
              <Radio className="h-3 w-3" />
              LIVE
            </Badge>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <Tv className="h-4 w-4" />
            Eurosport
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Title */}
        <div className="text-center mb-6 space-y-2">
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
            24 Hours of Le Mans <span className="text-primary">2026</span>
          </h1>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              13–14 June 2026
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Circuit de la Sarthe
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tv className="h-4 w-4" />
              {stream.name}
            </span>
          </div>
        </div>

        {/* Player */}
        <div className="relative rounded-xl overflow-hidden bg-black border border-border/40 shadow-2xl aspect-video">
          <iframe
            key={`${streamIdx}-${reloadKey}`}
            src={stream.url}
            className="w-full h-full"
            allow="autoplay; fullscreen; encrypted-media"
            allowFullScreen
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          />
        </div>

        {/* Stream switcher */}
        <div className="mt-4 flex flex-wrap items-center gap-2 justify-center">
          {STREAMS.map((s, i) => (
            <Button
              key={i}
              size="sm"
              variant={i === streamIdx ? "default" : "outline"}
              onClick={() => setStreamIdx(i)}
            >
              {s.name}
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setReloadKey((k) => k + 1)}
            className="gap-1"
          >
            <RefreshCw className="h-3 w-3" />
            Reload
          </Button>
        </div>

        {/* Notice */}
        <div className="mt-8 rounded-lg border border-border/40 bg-card/30 p-4 text-sm text-muted-foreground text-center">
          Hallyu+ is offline. This page is temporarily dedicated to broadcasting
          the <strong className="text-foreground">24 Hours of Le Mans 2026</strong> via
          Eurosport. If a stream is down, try another mirror above.
        </div>
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-xs text-muted-foreground">
        Eurosport is a trademark of Warner Bros. Discovery. Streams are sourced
        from third-party providers and are not hosted by Hallyu+.
      </footer>
    </div>
  );
};

export default Discontinued;
