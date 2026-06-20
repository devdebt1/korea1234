import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play, Plus, Info } from "lucide-react";
import { Movie, getImageUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  movies: Movie[];
}

export const HeroBanner = ({ movies }: HeroBannerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const featured = movies.slice(0, 6);
  const current = featured[currentIndex];

  const goTo = useCallback((i: number) => setCurrentIndex(i), []);
  const goNext = useCallback(
    () => setCurrentIndex((p) => (p + 1) % featured.length),
    [featured.length]
  );
  const goPrev = useCallback(
    () => setCurrentIndex((p) => (p - 1 + featured.length) % featured.length),
    [featured.length]
  );

  useEffect(() => {
    const timer = setInterval(goNext, 7000);
    return () => clearInterval(timer);
  }, [goNext]);

  if (!current) return null;

  const title = current.title || current.name || "";
  const isTV = current.media_type === "tv" || !current.title;
  const detailPath = isTV ? `/tv/${current.id}` : `/movie/${current.id}`;
  const year = (current.release_date || (current as any).first_air_date || "").slice(0, 4);

  return (
    <section className="relative w-full h-[78vh] min-h-[520px] max-h-[820px] overflow-hidden bg-background">
      {/* Backdrop image */}
      <div className="absolute inset-0">
        <img
          key={current.id}
          src={getImageUrl(current.backdrop_path, "original")}
          alt={title}
          className="w-full h-full object-cover animate-fade-in"
        />
        {/* Kocowa-style heavy gradients: left-to-right for text legibility + bottom fade */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full max-w-7xl mx-auto px-6 md:px-10 lg:px-14 flex flex-col justify-end pb-20 md:pb-28">
        <div className="max-w-2xl space-y-4 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-primary">
            <span className="h-px w-8 bg-primary" />
            Hallyu+ Featured
          </div>
          <h1
            className="font-display font-black text-4xl md:text-6xl lg:text-7xl leading-[0.95] text-foreground"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.5)" }}
          >
            {title}
          </h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {year && <span>{year}</span>}
            {year && <span className="h-1 w-1 rounded-full bg-muted-foreground/60" />}
            <span className="flex items-center gap-1">
              <span className="text-primary">★</span>
              {current.vote_average?.toFixed(1)}
            </span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/60" />
            <span className="uppercase tracking-wider">{isTV ? "K-Drama" : "K-Movie"}</span>
          </div>
          <p className="text-sm md:text-base text-foreground/85 line-clamp-3 max-w-xl leading-relaxed">
            {current.overview}
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Link
              to={detailPath}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold text-sm rounded-sm hover:bg-primary/90 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch Now
            </Link>
            <Link
              to={detailPath}
              className="inline-flex items-center gap-2 px-6 py-3 bg-foreground/10 backdrop-blur-sm text-foreground font-semibold text-sm rounded-sm hover:bg-foreground/20 transition-colors border border-foreground/15"
            >
              <Info className="h-4 w-4" />
              More Info
            </Link>
          </div>
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={goPrev}
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-background/40 hover:bg-background/70 backdrop-blur-sm flex items-center justify-center text-foreground transition-colors"
        aria-label="Previous"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={goNext}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-background/40 hover:bg-background/70 backdrop-blur-sm flex items-center justify-center text-foreground transition-colors"
        aria-label="Next"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Progress indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={cn(
              "h-[3px] transition-all rounded-full",
              i === currentIndex ? "w-10 bg-primary" : "w-5 bg-foreground/30 hover:bg-foreground/60"
            )}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
