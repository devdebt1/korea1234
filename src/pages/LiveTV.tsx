import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Radio, RefreshCw, ExternalLink, Tv } from "lucide-react";

type Channel = {
  name: string;
  region: "Korean" | "English" | "Dutch";
  flag: string;
  url: string;
  note?: string;
};

const CHANNELS: Channel[] = [
  // Korean
  {
    name: "KBS World",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://www.youtube.com/embed/live_stream?channel=UC5BMQOsAB8hKUyHu9KI6yig&autoplay=1",
    note: "Official KBS World 24/7 live",
  },
  {
    name: "Arirang TV",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://www.youtube.com/embed/live_stream?channel=UCfU22-7ZxBNBPzWF6wlBrNg&autoplay=1",
    note: "Korean culture & news in English",
  },
  {
    name: "YTN World",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://www.youtube.com/embed/live_stream?channel=UChlgI3UHCOnwUGzWzbJ3H5w&autoplay=1",
    note: "Korean 24h news",
  },
  {
    name: "MBC",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://dlhd.pk/stream/stream-558.php",
  },
  {
    name: "SBS Korea",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://dlhd.pk/stream/stream-559.php",
  },
  {
    name: "tvN Asia",
    region: "Korean",
    flag: "🇰🇷",
    url: "https://dlhd.pk/stream/stream-560.php",
  },
  // English
  {
    name: "BBC One",
    region: "English",
    flag: "🇬🇧",
    url: "https://dlhd.pk/stream/stream-81.php",
  },
  {
    name: "Sky News",
    region: "English",
    flag: "🇬🇧",
    url: "https://www.youtube.com/embed/live_stream?channel=UCoMdktPbSTixAyNGwb-UYkQ&autoplay=1",
    note: "UK 24h news",
  },
  {
    name: "CNN International",
    region: "English",
    flag: "🇺🇸",
    url: "https://dlhd.pk/stream/stream-156.php",
  },
  {
    name: "Al Jazeera English",
    region: "English",
    flag: "🌐",
    url: "https://www.youtube.com/embed/live_stream?channel=UCNye-wNBqNL5ZzHSJj3l8Bg&autoplay=1",
  },
  // Dutch
  {
    name: "NPO 1",
    region: "Dutch",
    flag: "🇳🇱",
    url: "https://dlhd.pk/stream/stream-376.php",
  },
  {
    name: "RTL 4",
    region: "Dutch",
    flag: "🇳🇱",
    url: "https://dlhd.pk/stream/stream-377.php",
  },
  {
    name: "Ziggo Sport NL",
    region: "Dutch",
    flag: "🇳🇱",
    url: "https://dlhd.pk/stream/stream-393.php",
  },
  {
    name: "NOS Journaal (Live)",
    region: "Dutch",
    flag: "🇳🇱",
    url: "https://www.youtube.com/embed/live_stream?channel=UCMr_BWxnpIDqaqd0c0AYHmw&autoplay=1",
    note: "Dutch news live",
  },
];

const LiveTV = () => {
  const [idx, setIdx] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<"All" | Channel["region"]>("All");

  const channel = CHANNELS[idx];
  const filtered = filter === "All" ? CHANNELS : CHANNELS.filter((c) => c.region === filter);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 md:px-8 lg:px-12 pt-24 pb-16 max-w-6xl">
          <header className="mb-6 flex items-start justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Live</p>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Tv className="h-6 w-6 text-primary" />
                Live TV Channels
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Korean, English and Dutch broadcasts — switch channels below.
              </p>
            </div>
            <Badge variant="destructive" className="gap-1 animate-pulse">
              <Radio className="h-3 w-3" />
              LIVE
            </Badge>
          </header>

          <div className="mb-2 flex items-center justify-between flex-wrap gap-2">
            <div className="text-sm">
              <span className="text-muted-foreground">Now watching:</span>{" "}
              <span className="font-semibold">
                {channel.flag} {channel.name}
              </span>{" "}
              <span className="text-xs text-muted-foreground">({channel.region})</span>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" onClick={() => setReloadKey((k) => k + 1)} className="gap-1">
                <RefreshCw className="h-3 w-3" /> Reload
              </Button>
              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded hover:bg-card/60 text-muted-foreground"
              >
                <ExternalLink className="h-3 w-3" /> Open in new tab
              </a>
            </div>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-black border border-border/40 shadow-2xl aspect-video">
            <iframe
              key={`${idx}-${reloadKey}`}
              src={channel.url}
              className="w-full h-full"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
            />
          </div>
          {channel.note && (
            <p className="mt-2 text-xs text-muted-foreground text-center">{channel.note}</p>
          )}

          <div className="mt-8">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {(["All", "Korean", "English", "Dutch"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    filter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filtered.map((c) => {
                const globalIdx = CHANNELS.indexOf(c);
                return (
                  <button
                    key={c.name}
                    onClick={() => {
                      setIdx(globalIdx);
                      setReloadKey((k) => k + 1);
                    }}
                    className={`text-left rounded-lg border p-3 transition-colors ${
                      globalIdx === idx
                        ? "border-primary bg-primary/10"
                        : "border-border/40 bg-card/30 hover:bg-card/60"
                    }`}
                  >
                    <div className="font-medium text-sm">
                      {c.flag} {c.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {c.region}
                      {c.note ? ` · ${c.note}` : ""}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Streams are sourced from third-party providers and are not hosted by us. If a player stays
            black, click <strong>Open in new tab</strong>.
          </p>
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default LiveTV;
