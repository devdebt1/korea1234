import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { searchMulti, getImageUrl, Movie } from "@/lib/tmdb";
import { Download, Search, ExternalLink, Copy, Film, Tv, Loader2, ShieldAlert, Magnet } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface YtsTorrent {
  url: string;
  hash: string;
  quality: string;
  type: string;
  size: string;
  seeds: number;
  peers: number;
}

interface YtsMovie {
  id: number;
  title_long: string;
  year: number;
  rating: number;
  runtime: number;
  language: string;
  torrents: YtsTorrent[];
}

const YTS_TRACKERS = [
  "udp://open.demonii.com:1337/announce",
  "udp://tracker.openbittorrent.com:80",
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://glotorrents.pw:6969/announce",
  "udp://tracker.leechers-paradise.org:6969",
  "udp://p4p.arenabg.ch:1337",
  "udp://tracker.internetwarriors.net:1337",
];

const buildMagnet = (hash: string, name: string) => {
  const trackers = YTS_TRACKERS.map((t) => `&tr=${encodeURIComponent(t)}`).join("");
  return `magnet:?xt=urn:btih:${hash}&dn=${encodeURIComponent(name)}${trackers}`;
};

const tvSearchProviders = (title: string) => [
  { name: "1337x", url: `https://1337x.to/search/${encodeURIComponent(title)}/1/` },
  { name: "EZTV", url: `https://eztv.re/search/${encodeURIComponent(title.replace(/\s+/g, "-"))}` },
  { name: "TorrentGalaxy", url: `https://torrentgalaxy.to/torrents.php?search=${encodeURIComponent(title)}` },
  { name: "Nyaa (Asian)", url: `https://nyaa.si/?q=${encodeURIComponent(title)}` },
];

const Downloads = () => {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [selected, setSelected] = useState<Movie | null>(null);

  const { data: results, isLoading: searching } = useQuery({
    queryKey: ["downloads-search", submitted],
    queryFn: () => searchMulti(submitted, 1),
    enabled: submitted.length > 1,
  });

  const isMovie = selected?.media_type === "movie" || (selected && "title" in selected && !selected.first_air_date && selected.release_date);
  const titleOf = (m: Movie) => m.title || m.name || "Untitled";

  const { data: ytsData, isLoading: loadingYts } = useQuery({
    queryKey: ["yts", selected?.id, titleOf(selected!)],
    queryFn: async () => {
      const t = titleOf(selected!);
      const res = await fetch(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(t)}&limit=20`);
      const json = await res.json();
      return (json?.data?.movies || []) as YtsMovie[];
    },
    enabled: !!selected && isMovie,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(query.trim());
    setSelected(null);
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    toast.success("Magnet link copied");
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 md:px-8 lg:px-12 pt-24 pb-16">
          {/* Header */}
          <div className="relative mb-10 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/15 via-background to-background p-8 md:p-12">
            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative">
              <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 hover:bg-primary/25">
                <Download className="h-3 w-3 mr-1.5" /> Hallyu+ Downloads
              </Badge>
              <h1 className="font-display text-4xl md:text-6xl font-black tracking-tight">
                Grab it{" "}
                <span className="bg-gradient-to-r from-primary via-primary to-primary/60 bg-clip-text text-transparent">
                  offline
                </span>
                .
              </h1>
              <p className="mt-3 max-w-xl text-muted-foreground">
                Search any movie or series and get direct magnet links or trusted torrent search shortcuts. All links open externally — Hallyu+ does not host any files.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 flex gap-2 max-w-2xl">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search a title, e.g. Squid Game, Parasite, Interstellar…"
                    className="pl-10 h-12 bg-card/60 border-border/60 focus-visible:ring-primary"
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                  Search
                </Button>
              </form>

              <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldAlert className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                <p>Downloading copyrighted material may be restricted in your region. Always use a VPN and respect local laws.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            {/* Results */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                {submitted ? "Results" : "Start searching"}
              </h2>

              {searching && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm py-8">
                  <Loader2 className="h-4 w-4 animate-spin" /> Searching TMDB…
                </div>
              )}

              {!searching && results?.results?.length === 0 && submitted && (
                <p className="text-sm text-muted-foreground py-8">No results for "{submitted}".</p>
              )}

              <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
                {results?.results
                  ?.filter((r: any) => r.media_type === "movie" || r.media_type === "tv")
                  .map((r) => (
                    <button
                      key={`${r.media_type}-${r.id}`}
                      onClick={() => setSelected(r)}
                      className={cn(
                        "w-full flex gap-3 p-2.5 rounded-2xl border text-left transition-all",
                        selected?.id === r.id
                          ? "border-primary/60 bg-primary/10 shadow-[0_0_0_1px_hsl(var(--primary)/0.4)]"
                          : "border-border/50 bg-card/40 hover:border-primary/30 hover:bg-card/70"
                      )}
                    >
                      <div className="h-20 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                        {r.poster_path && (
                          <img src={getImageUrl(r.poster_path, "w200")} alt="" className="h-full w-full object-cover" loading="lazy" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                          {r.media_type === "movie" ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                          {r.media_type}
                        </div>
                        <div className="font-semibold text-sm truncate">{titleOf(r)}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {(r.release_date || r.first_air_date || "").slice(0, 4)}
                          {r.vote_average > 0 && ` · ★ ${r.vote_average.toFixed(1)}`}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Detail panel */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              {!selected ? (
                <div className="rounded-3xl border border-dashed border-border/60 p-12 text-center text-muted-foreground">
                  <Magnet className="h-10 w-10 mx-auto mb-3 text-primary/60" />
                  <p className="text-sm">Pick a title from the results to see download options.</p>
                </div>
              ) : (
                <div className="rounded-3xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
                  {selected.backdrop_path && (
                    <div className="relative h-40 md:h-48">
                      <img src={getImageUrl(selected.backdrop_path, "w780")} alt="" className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent" />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                      {isMovie ? <><Film className="h-3.5 w-3.5" /> Movie</> : <><Tv className="h-3.5 w-3.5" /> Series</>}
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl font-black">{titleOf(selected)}</h3>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{selected.overview}</p>

                    <div className="h-px bg-border/50 my-6" />

                    {isMovie ? (
                      <>
                        <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3 flex items-center gap-2">
                          <Magnet className="h-4 w-4 text-primary" /> Magnet Links (YTS)
                        </h4>
                        {loadingYts && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                            <Loader2 className="h-4 w-4 animate-spin" /> Fetching torrents…
                          </div>
                        )}
                        {!loadingYts && ytsData && ytsData.length === 0 && (
                          <div className="text-sm text-muted-foreground py-4">
                            No YTS torrents found. Try the external search below.
                          </div>
                        )}
                        <div className="space-y-2">
                          {ytsData?.flatMap((m) =>
                            m.torrents.map((t) => {
                              const magnet = buildMagnet(t.hash, m.title_long);
                              return (
                                <div
                                  key={`${m.id}-${t.hash}`}
                                  className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/40 p-3 hover:border-primary/40 transition-colors"
                                >
                                  <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/20">
                                    {t.quality}
                                  </Badge>
                                  <div className="flex-1 min-w-0 text-xs">
                                    <div className="font-semibold truncate">{m.title_long}</div>
                                    <div className="text-muted-foreground">
                                      {t.type} · {t.size} · 🌱 {t.seeds} / {t.peers}
                                    </div>
                                  </div>
                                  <Button asChild size="sm" className="bg-primary hover:bg-primary/90 h-8">
                                    <a href={magnet}>
                                      <Download className="h-3.5 w-3.5 mr-1" /> Get
                                    </a>
                                  </Button>
                                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => copy(magnet)}>
                                    <Copy className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mt-6 mb-3">
                          Search elsewhere
                        </h4>
                      </>
                    ) : (
                      <h4 className="text-sm font-bold uppercase tracking-wider text-foreground mb-3 flex items-center gap-2">
                        <ExternalLink className="h-4 w-4 text-primary" /> Search on trusted trackers
                      </h4>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {tvSearchProviders(titleOf(selected)).map((p) => (
                        <Button
                          key={p.name}
                          asChild
                          variant="outline"
                          className="justify-between border-border/60 hover:border-primary/50 hover:bg-primary/5"
                        >
                          <a href={p.url} target="_blank" rel="noopener noreferrer">
                            {p.name}
                            <ExternalLink className="h-3.5 w-3.5 ml-2 opacity-60" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default Downloads;
