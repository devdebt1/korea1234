import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Movie } from "@/lib/tmdb";
import { MovieCard } from "./MovieCard";
import { cn } from "@/lib/utils";

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  className?: string;
  showProgress?: boolean;
  progressData?: Record<number, number>;
  icon?: React.ReactNode;
  variant?: "default" | "large";
  onRemove?: (movieId: number) => void;
  linkTo?: string;
}

export const MovieCarousel = ({
  title,
  movies,
  className,
  showProgress,
  progressData,
  icon,
  variant = "default",
  onRemove,
  linkTo,
}: MovieCarouselProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScrollability = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollability();
    const el = scrollRef.current;
    if (el) {
      el.addEventListener("scroll", checkScrollability);
      window.addEventListener("resize", checkScrollability);
      return () => {
        el.removeEventListener("scroll", checkScrollability);
        window.removeEventListener("resize", checkScrollability);
      };
    }
  }, [movies]);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      const amount = scrollRef.current.clientWidth * 0.75;
      scrollRef.current.scrollBy({
        left: dir === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  if (!movies.length) return null;

  return (
    <section className={cn("relative group/carousel", className)}>
      <div className="flex items-end justify-between mb-5 px-5 md:px-10 lg:px-16">
        <div>
          <span className="mb-2 block text-[9px] uppercase tracking-[0.22em] text-primary">THE COLLECTION</span>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-foreground">
            {title}
          </h2>
        </div>
        {linkTo && (
          <Link
            to={linkTo}
            className="inline-flex items-center gap-1 pb-1 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors"
          >
            View all
            <ChevronRight className="h-3 w-3" />
          </Link>
        )}
      </div>


      <div className="relative">
        {/* Nav arrows */}
        {canScrollLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-2 top-[42%] -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-background/80 hover:bg-background flex items-center justify-center border border-foreground/10 backdrop-blur transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-2 top-[42%] -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-background/80 hover:bg-background flex items-center justify-center border border-foreground/10 backdrop-blur transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}

        {/* Scrollable content */}
        <div
          ref={scrollRef}
          className="flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar scroll-smooth px-5 md:px-10 lg:px-16 pb-3"
        >
          {movies.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              variant={variant === "large" ? "large" : "default"}
              showProgress={showProgress}
              progress={progressData?.[movie.id]}
              index={index}
              onRemove={onRemove ? () => onRemove(movie.id) : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
