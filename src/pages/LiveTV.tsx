import { useState, useMemo, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Radio, RefreshCw, ExternalLink, Tv } from "lucide-react";
import { DLHD_CHANNELS, DLHD_CATEGORIES, dlhdEmbedUrl, type DlhdChannel } from "@/data/dlhdChannels";
import { useDailyQuests } from "@/hooks/useDailyQuests";

const LiveTV = () => {
  const [idx, setIdx] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<(typeof DLHD_CATEGORIES)[number]>("All");
  const [isLoading, setIsLoading] = useState(true);
  const [loadIssue, setLoadIssue] = useState(false);
  const { trackProgress } = useDailyQuests();

  useEffect(() => { trackProgress("visit_live_tv"); }, [trackProgress]);

  const channel = DLHD_CHANNELS[idx];
  const filtered = useMemo(
    () => (filter === "All" ? DLHD_CHANNELS : DLHD_CHANNELS.filter((c) => c.category === filter)),
    [filter]
  );

  const url = dlhdEmbedUrl(channel.id);

  useEffect(() => {
    setIsLoading(true);
    setLoadIssue(false);
    const timer = setTimeout(() => {
      setLoadIssue(true);
      setIsLoading(false);
    }, 14000);
    return () => clearTimeout(timer);
  }, [channel.id, reloadKey]);

  const reloadChannel = () => {
    setIsLoading(true);
    setLoadIssue(false);
    setReloadKey((k) => k + 1);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 md:px-8 lg:px-12 pt-24 pb-16 max-w-6xl">
          <header className="mb-6 flex items-start justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Live</p>
              <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight flex items-center gap-2">
                <Tv className="h-7 w-7 text-primary" />
                Live TV
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Korean, sports, news and international channels — switch any time.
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
              <span className="text-xs text-muted-foreground">({channel.category})</span>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="ghost" onClick={reloadChannel} className="gap-1">
                <RefreshCw className="h-3 w-3" /> Reload
              </Button>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded hover:bg-card/60 text-muted-foreground"
              >
                <ExternalLink className="h-3 w-3" /> Open in new tab
              </a>
            </div>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-black border border-border/40 shadow-2xl aspect-video">
            {(isLoading || loadIssue) && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/95 px-4">
                <div className="max-w-sm text-center space-y-4">
                  {isLoading ? (
                    <div className="mx-auto h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                  ) : (
                    <div className="mx-auto h-12 w-12 rounded-full border border-primary/25 bg-primary/10 flex items-center justify-center">
                      <Tv className="h-6 w-6 text-primary" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">
                      {isLoading ? `Loading ${channel.name}` : "This channel may block embedded playback"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {isLoading
                        ? "If it stays black, reload or open it in a new tab."
                        : "Use reload, choose another channel, or open the stream directly."}
                    </p>
                  </div>
                  <div className="flex justify-center gap-2 flex-wrap">
                    <Button size="sm" onClick={reloadChannel} className="gap-1">
                      <RefreshCw className="h-3 w-3" /> Reload
                    </Button>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-border/50 px-3 py-2 text-xs font-medium hover:bg-card/60"
                    >
                      <ExternalLink className="h-3 w-3" /> Open in new tab
                    </a>
                  </div>
                </div>
              </div>
            )}
            <iframe
              key={`${channel.id}-${reloadKey}`}
              src={url}
              className="w-full h-full"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="no-referrer"
              onLoad={() => {
                setIsLoading(false);
                setLoadIssue(false);
              }}
              onError={() => {
                setIsLoading(false);
                setLoadIssue(true);
              }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
            />
          </div>
          {channel.note && (
            <p className="mt-2 text-xs text-muted-foreground text-center">{channel.note}</p>
          )}

          <div className="mt-8">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {DLHD_CATEGORIES.map((f) => (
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
              {filtered.map((c: DlhdChannel) => {
                const globalIdx = DLHD_CHANNELS.indexOf(c);
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setIdx(globalIdx);
                      reloadChannel();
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
                      {c.category} · {c.language}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Streams are provided by third-party sources (dlhd.pk). If a player stays black, use{" "}
            <strong>Open in new tab</strong>.
          </p>
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default LiveTV;
