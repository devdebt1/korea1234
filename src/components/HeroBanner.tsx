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
  const collageItems = Array.from({ length: 18 }, (_, index) => featured[index % featured.length]).filter(
    (movie): movie is Movie => Boolean(movie)
  );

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

  const isTV = current.media_type === "tv" || !current.title;
  const detailPath = isTV ? `/tv/${current.id}` : `/movie/${current.id}`;
  const year = (current.release_date || (current as any).first_air_date || "").slice(0, 4);

  return (
    <section className="relative w-full h-[92vh] min-h-[620px] max-h-[920px] overflow-hidden bg-background">
      <div className="absolute inset-[-10%] origin-center -rotate-6 scale-110 opacity-70">
        <div className="grid grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
          {collageItems.map((movie, index) => {
            const image = getImageUrl(movie.backdrop_path || movie.poster_path, "w780");
            return (
              <div
                key={`${movie.id}-${index}`}
                className={cn(
                  "aspect-video overflow-hidden rounded-md border border-foreground/10 bg-surface-2 shadow-card",
                  index % 5 === 1 && "translate-y-8",
                  index % 5 === 3 && "-translate-y-5"
                )}
              >
                {image && (
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                    loading={index < 10 ? "eager" : "lazy"}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-background/35" />
      <div className="absolute inset-0 bg-background/20" />

      <div className="absolute right-8 top-24 hidden lg:block w-[22rem] animate-fade-in">
        <div className="aspect-[2/3] overflow-hidden rounded-md border border-foreground/10 bg-surface-2 shadow-hover">
          <img
            key={current.id}
            src={getImageUrl(current.poster_path || current.backdrop_path, "w500")}
            alt={fullTitle}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="relative z-10 h-full max-w-7xl mx-auto px-5 md:px-10 lg:px-16 pt-24 flex flex-col justify-center">
        <div className="max-w-3xl animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-6 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-primary">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-xs font-extrabold uppercase">Hallyu+ Featured</span>
          </div>

          <h1
            className="font-display font-black text-5xl md:text-7xl lg:text-8xl leading-[0.95] mb-6"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.6)" }}
          >
            {fullTitle}
          </h1>

          <div className="flex items-center gap-3 text-sm font-bold text-foreground/80 mb-7 flex-wrap">
            <span className="rounded-sm border border-foreground/30 px-2 py-1 text-xs">4K</span>
            {year && <span>{year}</span>}
            <span className="flex items-center gap-1.5">
              <span className="text-primary">★</span>
              {current.vote_average?.toFixed(1)}
            </span>
            <span className="text-foreground/40">|</span>
            <span className="uppercase">{isTV ? "K-Drama" : "K-Movie"}</span>
          </div>

          <p className="text-base md:text-lg text-foreground/80 leading-relaxed max-w-2xl mb-9 line-clamp-3 font-medium">
            {current.overview}
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to={detailPath}
              className="inline-flex items-center gap-3 px-8 py-3.5 bg-primary text-primary-foreground font-extrabold text-sm rounded-full hover:bg-primary/90 transition-all hover:scale-[1.02]"
            >
              <Play className="h-4 w-4 fill-current" />
              Watch Now
            </Link>
            <Link
              to={detailPath}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-foreground/10 backdrop-blur-xl text-foreground font-bold text-sm rounded-full hover:bg-foreground/20 transition-all hover:scale-[1.02] border border-foreground/20"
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
        className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-background/45 hover:bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground transition-colors border border-foreground/10"
        aria-label="Previous"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={goNext}
        className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-background/45 hover:bg-background/80 backdrop-blur-sm flex items-center justify-center text-foreground transition-colors border border-foreground/10"
        aria-label="Next"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Counter + progress */}
      <div className="absolute bottom-10 right-6 md:right-16 z-10 flex items-center gap-2">
        <span className="text-xs font-bold text-foreground/60 mr-2">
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
