import { useState, useEffect } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Radio,
  Calendar,
  MapPin,
  Tv,
  RefreshCw,
  Globe,
  ExternalLink,
} from "lucide-react";

// 24h of Le Mans 2026 — race start: Saturday 13 June 2026, 16:00 CEST (14:00 UTC)
const RACE_START_UTC = new Date("2026-06-13T14:00:00Z").getTime();
const RACE_END_UTC = RACE_START_UTC + 24 * 60 * 60 * 1000;

type Channel = {
  name: string;
  lang: string;
  url: string;
  note?: string;
};

// All dlhd.pk IDs verified via their public listings.
const CHANNELS: Channel[] = [
  // --- English ---
  {
    name: "Eurosport 1 (English)",
    lang: "🇬🇧 English",
    url: "https://dlhd.pk/stream/stream-231.php",
    note: "Eurosport feed with English commentary",
  },
  {
    name: "Eurosport 2 (English)",
    lang: "🇬🇧 English",
    url: "https://dlhd.pk/stream/stream-232.php",
  },
  {
    name: "TNT Sports 1 UK",
    lang: "🇬🇧 English",
    url: "https://dlhd.pk/stream/stream-31.php",
    note: "UK sports backup feed",
  },
  {
    name: "FIA WEC — Official YouTube",
    lang: "🌐 English",
    url: "https://www.youtube.com/embed/live_stream?channel=UCwU7U7PiarcJKLjDJTnANjw&autoplay=1",
    note: "Free official pit lane / highlights feed",
  },
  // --- Dutch ---
  {
    name: "Ziggo Sport NL",
    lang: "🇳🇱 Nederlands",
    url: "https://dlhd.pk/stream/stream-393.php",
    note: "Hoofdkanaal Ziggo Sport",
  },
  {
    name: "Ziggo Sport 2 NL",
    lang: "🇳🇱 Nederlands",
    url: "https://dlhd.pk/stream/stream-398.php",
  },
  {
    name: "Eurosport 1 NL",
    lang: "🇳🇱 Nederlands",
    url: "https://dlhd.pk/stream/stream-233.php",
    note: "Nederlandse Eurosport-uitzending",
  },
  // --- French (backup) ---
  {
    name: "Eurosport 1 France",
    lang: "🇫🇷 Français",
    url: "https://dlhd.pk/stream/stream-772.php",
    note: "Backup with French commentary",
  },
];

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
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
  const now = useNow();

  const diff = Math.max(0, RACE_START_UTC - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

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
            EN · NL · FR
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
              Streams go live automatically when the broadcast begins.
            </p>
          </div>
        )}

        <div className="mb-2 flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm">
            <span className="text-muted-foreground">Now watching:</span>{" "}
            <span className="font-semibold">{stream.name}</span>{" "}
            <span className="text-xs text-muted-foreground">({stream.lang})</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setReloadKey((k) => k + 1)}
              className="gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              Reload
            </Button>
            <a
              href={stream.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded hover:bg-card/60 text-muted-foreground"
            >
              <ExternalLink className="h-3 w-3" />
              Open in new tab
            </a>
          </div>
        </div>

        <div className="relative rounded-xl overflow-hidden bg-black border border-border/40 shadow-2xl aspect-video">
          <iframe
            key={`${streamIdx}-${reloadKey}`}
            src={stream.url}
            className="w-full h-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        </div>

        <p className="mt-2 text-xs text-muted-foreground text-center">
          {stream.note ? `${stream.note} · ` : ""}
          If the player stays black, click <strong>Open in new tab</strong> — some
          providers block iframe embedding.
        </p>

        <div className="mt-6">
          <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Tv className="h-4 w-4" />
            All channels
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
                  {c.lang}
                  {c.note ? ` · ${c.note}` : ""}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-border/40 bg-card/30 p-4 text-sm text-muted-foreground text-center">
          Hallyu+ is offline. This page is temporarily dedicated to broadcasting
          the <strong className="text-foreground">24 Hours of Le Mans 2026</strong> in
          English, Dutch and French. If a stream is down, switch channel or open it
          in a new tab.
        </div>
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-xs text-muted-foreground">
        Streams are sourced from third-party providers and are not hosted by
        Hallyu+. All trademarks belong to their respective owners.
      </footer>
    </div>
  );
};

export default Discontinued;
