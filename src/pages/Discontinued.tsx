import { useState, useEffect } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Radio, Calendar, MapPin, Tv, RefreshCw, Globe } from "lucide-react";

// 24h of Le Mans 2026 — race start: Saturday 13 June 2026, 16:00 CEST (14:00 UTC)
const RACE_START_UTC = new Date("2026-06-13T14:00:00Z").getTime();
const RACE_END_UTC = RACE_START_UTC + 24 * 60 * 60 * 1000;

type Channel = {
  name: string;
  country: string;
  url: string;
  note?: string;
};

const CHANNELS: Channel[] = [
  {
    name: "Eurosport 1 (UK/EU)",
    country: "🇬🇧 English",
    url: "https://embedsports.top/embed/alpha/eurosport-1/1",
  },
  {
    name: "Eurosport 1 — Mirror",
    country: "🇬🇧 English",
    url: "https://sportsurge.club/embed/eurosport1",
  },
  {
    name: "Eurosport 2 (UK/EU)",
    country: "🇬🇧 English",
    url: "https://embedsports.top/embed/alpha/eurosport-2/1",
  },
  {
    name: "Motor Trend / HBO Max",
    country: "🇺🇸 English",
    url: "https://embedsports.top/embed/alpha/motortrend/1",
    note: "Official US broadcaster of the FIA WEC",
  },
  {
    name: "Discovery+ (UK)",
    country: "🇬🇧 English",
    url: "https://www.thedaddylive.click/embed/stream-44.php",
  },
  {
    name: "FIA WEC — Official YouTube",
    country: "🌐 English",
    url: "https://www.youtube.com/embed/live_stream?channel=UCWQXNmqu8m0fbcxlfHwhSAQ&autoplay=1",
    note: "Free official highlights & pit lane feed",
  },
  {
    name: "Radio Le Mans (Audio)",
    country: "🎙️ English",
    url: "https://www.youtube.com/embed/live_stream?channel=UCwQGY_HQc8KOJ7Pu_DqJa6w&autoplay=1",
    note: "Legendary English-language audio commentary",
  },
];

function useCountdown(target: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { diff, d, h, m, s };
}

const Box = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center bg-card/50 border border-border/40 rounded-lg px-4 py-3 min-w-[70px]">
    <span className="text-3xl md:text-4xl font-bold tabular-nums text-primary">
      {value.toString().padStart(2, "0")}
    </span>
    <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
      {label}
    </span>
  </div>
);

const Discontinued = () => {
  const [streamIdx, setStreamIdx] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const { diff, d, h, m, s } = useCountdown(RACE_START_UTC);

  const now = Date.now();
  const isLive = now >= RACE_START_UTC && now <= RACE_END_UTC;
  const isFinished = now > RACE_END_UTC;
  const stream = CHANNELS[streamIdx];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/40 bg-card/30 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="md" />
            {isLive && (
              <Badge variant="destructive" className="gap-1 animate-pulse">
                <Radio className="h-3 w-3" />
                LIVE
              </Badge>
            )}
            {!isLive && !isFinished && (
              <Badge variant="secondary" className="gap-1">
                <Calendar className="h-3 w-3" />
                Upcoming
              </Badge>
            )}
            {isFinished && <Badge variant="outline">Finished</Badge>}
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <Globe className="h-4 w-4" />
            English Broadcasters
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="text-center mb-6 space-y-2">
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
            24 Hours of Le Mans <span className="text-primary">2026</span>
          </h1>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              13–14 June 2026 · 16:00 CEST
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              Circuit de la Sarthe
            </span>
          </div>
        </div>

        {!isLive && !isFinished && diff > 0 && (
          <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
            <p className="text-sm uppercase tracking-wider text-muted-foreground mb-3">
              Race starts in
            </p>
            <div className="flex items-center justify-center gap-2 md:gap-3 flex-wrap">
              <Box value={d} label="Days" />
              <Box value={h} label="Hours" />
              <Box value={m} label="Min" />
              <Box value={s} label="Sec" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Streams will go live automatically when broadcast begins.
            </p>
          </div>
        )}

        <div className="mb-2 flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm">
            <span className="text-muted-foreground">Now watching:</span>{" "}
            <span className="font-semibold">{stream.name}</span>{" "}
            <span className="text-xs text-muted-foreground">({stream.country})</span>
          </div>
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

        <div className="relative rounded-xl overflow-hidden bg-black border border-border/40 shadow-2xl aspect-video">
          <iframe
            key={`${streamIdx}-${reloadKey}`}
            src={stream.url}
            className="w-full h-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          />
        </div>

        {stream.note && (
          <p className="mt-2 text-xs text-muted-foreground text-center">{stream.note}</p>
        )}

        <div className="mt-6">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Tv className="h-4 w-4" />
            English-language channels
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHANNELS.map((c, i) => (
              <button
                key={i}
                onClick={() => {
                  setStreamIdx(i);
                  setReloadKey((k) => k + 1);
                }}
                className={`text-left rounded-lg border p-3 transition-colors ${
                  i === streamIdx
                    ? "border-primary bg-primary/10"
                    : "border-border/40 bg-card/30 hover:bg-card/60"
                }`}
              >
                <div className="font-medium text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {c.country}
                  {c.note ? ` · ${c.note}` : ""}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-border/40 bg-card/30 p-4 text-sm text-muted-foreground text-center">
          Hallyu+ is offline. This page is temporarily dedicated to broadcasting
          the <strong className="text-foreground">24 Hours of Le Mans 2026</strong>{" "}
          in English. If a stream is down, switch to another channel above or hit Reload.
        </div>
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-xs text-muted-foreground">
        Streams are sourced from third-party providers and are not hosted by Hallyu+.
        All trademarks belong to their respective owners.
      </footer>
    </div>
  );
};

export default Discontinued;
