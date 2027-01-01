import { useState } from "react";
import { Link } from "react-router-dom";
import { Film, X } from "lucide-react";
import { Movie, getImageUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

interface MovieCardProps {
  movie: Movie;
  className?: string;
  showProgress?: boolean;
  progress?: number;
  style?: React.CSSProperties;
  variant?: "default" | "large" | "compact";
  index?: number;
  onRemove?: () => void;
}

export const MovieCard = ({
  movie,
  className,
  showProgress,
  progress,
  style,
  variant = "default",
  index = 0,
  onRemove,
}: MovieCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  const backdropUrl = getImageUrl(movie.backdrop_path, "w780");
  const posterUrl = getImageUrl(movie.poster_path, "w500");
  const imageUrl = posterUrl || backdropUrl;
  const title = movie.title || movie.name || "Unknown";
  const isTV = movie.media_type === "tv" || !!movie.name && !movie.title;
  const detailPath = isTV ? `/tv/${movie.id}` : `/movie/${movie.id}`;

  const sizeClasses = {
    default: "w-[150px] sm:w-[170px] md:w-[190px] lg:w-[180px]",
    large: "w-[180px] sm:w-[210px] md:w-[240px] lg:w-[260px]",
    compact: "w-[132px] sm:w-[150px] md:w-[168px]",
  };

  return (
    <div className={cn("flex-shrink-0 max-w-full", sizeClasses[variant])} style={style}>
      <Link
        to={detailPath}
        className={cn("group relative block rounded-lg overflow-hidden", className)}
      >
        {/* Poster card */}
        <div className="aspect-[2/3] relative overflow-hidden rounded-lg border border-foreground/5 bg-surface-2">
          {!imageLoaded && (
            <div className="absolute inset-0 bg-muted animate-pulse" />
          )}

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className={cn(
                "w-full h-full object-cover transition-transform duration-700 group-hover:scale-105",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <Film className="h-10 w-10 text-muted-foreground" />
            </div>
          )}

          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background/60 to-transparent" />
          <div className="absolute left-2 top-2 rounded-sm border border-foreground/20 bg-background/60 backdrop-blur px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-foreground/80">
            {isTV ? "TV" : "Movie"}
          </div>

          {/* Hover gradient + play */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center shadow-2xl">
              <svg className="h-5 w-5 fill-primary-foreground" viewBox="0 0 20 20">
                <path d="M4.5 3.5a1 1 0 011.5-.866l10 5.5a1 1 0 010 1.732l-10 5.5A1 1 0 014.5 14.5V3.5z" />
              </svg>
            </div>
          </div>

          {/* Remove Button */}
          {onRemove && (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRemove(); }}
              className="absolute top-2 right-2 z-20 h-7 w-7 rounded bg-destructive/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove"
            >
              <X className="h-3.5 w-3.5 text-destructive-foreground" />
            </button>
          )}

          {/* Progress Bar */}
          {showProgress && progress !== undefined && progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/80 z-10">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-background via-background/80 to-transparent translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <h3 className="text-sm font-extrabold line-clamp-2 text-foreground">
              {title}
            </h3>
          </div>
        </div>

        {/* Title below */}
        <div className="mt-2 px-0.5">
          <h3 className="text-sm font-medium line-clamp-2 text-foreground/90 group-hover:text-primary transition-colors leading-tight">
            {title}
          </h3>
        </div>
      </Link>
    </div>
  );
};

