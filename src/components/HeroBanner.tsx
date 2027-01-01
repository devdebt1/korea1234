import { useState } from "react";
import { Link } from "react-router-dom";
import { Play, ArrowUpRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Movie, getImageUrl } from "@/lib/tmdb";
export const HeroBanner = ({ movies }: { movies: Movie[] }) => {
  const [index, setIndex] = useState(0); const featured = movies.filter(m => m.backdrop_path).slice(0, 5); const current = featured[index % featured.length];
  if (!current) return null;
  const tv = current.media_type === "tv" || !current.title; const path = `/${tv ? "tv" : "movie"}/${current.id}`;
  return <section className="relative min-h-[650px] h-[78vh] max-h-[830px] overflow-hidden bg-background">
    <img key={current.id} src={getImageUrl(current.backdrop_path, "original")} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />
    <div className="absolute inset-0 bg-gradient-to-r from-background via-background/65 to-background/5" /><div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
    <div className="relative h-full flex flex-col justify-end px-5 md:px-10 lg:px-16 pb-24 pt-32">
      <div className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.24em]"><span className="bg-primary text-primary-foreground px-2.5 py-1 rounded-sm">In the spotlight</span><span className="text-foreground/75">Your next obsession</span></div>
      <h1 className="max-w-3xl font-display text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter leading-[1.05] mb-6">{current.title || current.name}</h1>
      <div className="flex gap-4 items-center text-sm mb-5 text-foreground/80"><span className="flex gap-1.5 items-center text-primary"><Star className="h-3.5 w-3.5 fill-current" />{current.vote_average.toFixed(1)}</span><span>{(current.release_date || current.first_air_date || "").slice(0, 4)}</span><span className="border border-foreground/25 px-1.5 rounded text-[10px] uppercase">{tv ? "Series" : "Film"}</span><span>Korean</span></div>
      <p className="max-w-lg text-sm md:text-base leading-relaxed text-foreground/65 line-clamp-3 mb-7">{current.overview}</p>
      <div className="flex gap-3"><Link to={`${path}?play=1`} className="flex items-center gap-2 bg-primary text-primary-foreground rounded-md px-7 py-3.5 font-bold text-sm hover:bg-primary/90"><Play className="h-4 w-4 fill-current" />Start watching</Link><Link to={path} className="flex items-center gap-2 border border-foreground/25 bg-foreground/5 backdrop-blur rounded-md px-5 py-3.5 text-sm font-semibold hover:bg-foreground/15">More details<ArrowUpRight className="h-4 w-4" /></Link></div>
    </div>
    <div className="absolute bottom-9 right-5 md:right-16 flex items-center gap-5"><span className="text-xs tracking-widest text-muted-foreground"><span className="text-foreground">0{index + 1}</span> / 0{featured.length}</span><button aria-label="Previous featured title" className="rounded-full p-2 border border-border bg-background/30" onClick={() => setIndex((index - 1 + featured.length) % featured.length)}><ChevronLeft className="h-4 w-4" /></button><button aria-label="Next featured title" className="rounded-full p-2 border border-border bg-background/30" onClick={() => setIndex((index + 1) % featured.length)}><ChevronRight className="h-4 w-4" /></button></div>
  </section>;
};
