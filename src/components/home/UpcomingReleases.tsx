import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { MovieCard } from "@/components/MovieCard";
import { daysUntilRelease, releaseDate } from "@/lib/homeReleases";
import type { Movie } from "@/lib/tmdb";

export function UpcomingReleases({ movies }: { movies: Movie[] }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  if (!movies.length) return null;
  return (
    <section aria-label="Coming Soon" className="relative">
      <div className="mb-5 px-5 md:px-10 lg:px-16">
        <span className="mb-2 block h-1 w-9 rounded-full bg-primary" />
        <h2 className="font-display text-xl md:text-3xl font-black text-foreground">Coming Soon</h2>
      </div>
      <div className="flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar px-5 md:px-10 lg:px-16 pb-3">
        {movies.map((movie) => {
          const date = releaseDate(movie);
          const days = daysUntilRelease(date, now);
          return (
            <div key={`${movie.media_type}-${movie.id}`} className="w-[150px] sm:w-[170px] md:w-[190px] lg:w-[210px] shrink-0">
              <MovieCard movie={movie} />
              <div className="mt-3 flex items-center gap-2 text-primary">
                <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-sm font-semibold tabular-nums">
                  {days === 0 ? "Premiere day" : `${days} ${days === 1 ? "day" : "days"} to premiere`}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Expected {new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}