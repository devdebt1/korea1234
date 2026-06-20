import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play, Info } from "lucide-react";
import { Movie, getImageUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

interface HeroBannerProps {
  movies: Movie[];
}

export const HeroBanner = ({ movies }: HeroBannerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const featured = movies.slice(0, 5);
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
    const timer = setInterval(goNext, 8000);
    return () => clearInterval(timer);
  }, [goNext]);

  if (!current) return null;

  const fullTitle = (current.title || current.name || "").trim();
  const titleParts = fullTitle.split(" ");
  const lastWord = titleParts.length > 1 ? titleParts.pop()! : "";
  const firstPart = titleParts.join(" ");

  const isTV = current.media_type === "tv" || !current.title;
  const detailPath = isTV ? `/tv/${current.id}` : `/movie/${current.id}`;
  const year = (current.release_date || (current as any).first_air_date || "").slice(0, 4);

  return (
    <section className="relative w-full h-[90vh] min-h-[600px] max-h-[900px] overflow-hidden bg-background">
      {/* Backdrop */}
      <div className="absolute inset-0">
        <img
          key={current.id}
          src={getImageUrl(current.backdrop_path, "original")}
          alt={fullTitle}
          className="w-full h-full object-cover animate-fade-in"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 lg:px-16 pt-20 flex flex-col justify-center">
        <div className="max-w-3xl animate-fade-in">
          <div className="flex items-center gap-2 mb-6">
            <span className="w-6 h-[2px] bg-primary" />
            <span className="text-[10px] font-black tracking-[0.3em] uppercase text-primary">
              Hallyu+ Featured
            </span>
          </div>

          <h1
            className="font-display font-black text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[0.9] uppercase mb-6"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.6)" }}
          >
            {lastWord ? (
              <>
                {firstPart} <br className="hidden md:block" />
                <span className="text-primary">{lastWord}</span>
              </>
            ) : (
              fullTitle
            )}
          </h1>

          <div className="flex items-center gap-5 text-xs font-bold tracking-wider text-foreground/80 mb-8">
            <span className="px-1.5 py-0.5 border border-foreground/30 rounded-sm text-[9px]">4K</span>
            {year && <span>{year}</span>}
            <span className="flex items-center gap-1.5">
              <span className="text-primary">★</span>
              {current.vote_average?.toFixed(1)}
            </span>
            <span className="text-foreground/40">|</span>
            <span className="uppercase">{isTV ? "K-Drama" : "K-Movie"}</span>
          </div>

          <p className="text-base md:text-lg text-foreground/70 leading-relaxed max-w-xl mb-10 line-clamp-3 font-medium">
            {current.overview}
          </p>

          <div className="flex items-center gap-4">
            <Link
              to={detailPath}
              className="inline-flex items-center gap-3 px-8 py-3.5 bg-primary text-primary-foreground font-bold text-sm rounded-full hover:bg-primary/90 transition-all hover:scale-105"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch Now
            </Link>
            <Link
              to={detailPath}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-foreground/10 backdrop-blur-xl text-foreground font-bold text-sm rounded-full hover:bg-foreground/20 transition-all hover:scale-105 border border-foreground/15"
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

      {/* Counter + progress */}
      <div className="absolute bottom-10 right-6 md:right-16 z-10 flex items-center gap-2">
        <span className="text-[10px] font-bold text-foreground/50 mr-2 tracking-wider">
          {String(currentIndex + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}
        </span>
        {featured.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={cn(
              "h-1 rounded-full transition-all",
              i === currentIndex ? "w-12 bg-primary" : "w-6 bg-foreground/20 hover:bg-foreground/40"
            )}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
