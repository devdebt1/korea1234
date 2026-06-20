import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { HeroBanner } from "@/components/HeroBanner";
import { Footer } from "@/components/Footer";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { MovieCarousel } from "@/components/MovieCarousel";
import { PageTransition } from "@/components/PageTransition";
import { fetchKDramas, fetchKMovies } from "@/lib/tmdb";
import { getContinueWatching, WatchProgress, removeWatchProgress } from "@/lib/watchHistory";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { Movie } from "@/lib/tmdb";

const Index = () => {
  const [continueWatching, setContinueWatching] = useState<WatchProgress[]>([]);
  const { getHistory } = useWatchHistory();

  useEffect(() => {
    const progressItems = getContinueWatching();
    const historyItems = getHistory();
    const ids = new Set(progressItems.map((p) => p.movieId));
    const extra: WatchProgress[] = historyItems
      .filter((h) => !ids.has(h.contentId))
      .slice(0, 10)
      .map((h) => ({
        movieId: h.contentId,
        title: h.title,
        posterPath: h.posterPath,
        backdropPath: null,
        progress: 0,
        currentTime: 0,
        duration: 0,
        lastWatched: h.lastWatched,
      }));
    setContinueWatching([...progressItems, ...extra].slice(0, 15));
  }, [getHistory]);

  const { data: trending, isLoading } = useQuery({
    queryKey: ["kdrama-home", "trending"],
    queryFn: () => fetchKDramas("popularity.desc"),
  });
  const { data: latest } = useQuery({
    queryKey: ["kdrama-home", "latest"],
    queryFn: () => fetchKDramas("first_air_date.desc"),
  });
  const { data: originals } = useQuery({
    queryKey: ["kdrama-home", "originals"],
    queryFn: () => fetchKDramas("vote_average.desc"),
  });
  const { data: romance } = useQuery({
    queryKey: ["kdrama-home", "romance"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "10749"),
  });
  const { data: thriller } = useQuery({
    queryKey: ["kdrama-home", "thriller"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "9648,80"),
  });
  const { data: comedy } = useQuery({
    queryKey: ["kdrama-home", "comedy"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "35"),
  });
  const { data: kmovies } = useQuery({
    queryKey: ["kdrama-home", "movies"],
    queryFn: () => fetchKMovies("popularity.desc"),
  });
  const { data: variety } = useQuery({
    queryKey: ["kdrama-home", "variety"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "10764"),
  });
  const { data: topRated } = useQuery({
    queryKey: ["kdrama-home", "top"],
    queryFn: () => fetchKDramas("vote_count.desc"),
  });

  const cwMovies: Movie[] = continueWatching
    .filter((item) => item.posterPath)
    .map((item) => ({
      id: item.movieId,
      title: item.title,
      poster_path: item.posterPath,
      backdrop_path: item.backdropPath,
      overview: "",
      release_date: "",
      vote_average: 0,
      vote_count: 0,
      genre_ids: [],
      popularity: 0,
      adult: false,
      original_language: "",
    }));

  const progressData = continueWatching.reduce(
    (acc, item) => ({ ...acc, [item.movieId]: item.progress }),
    {} as Record<number, number>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-40">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />

        {trending?.results && <HeroBanner movies={trending.results} />}

        <main className="py-12 space-y-14 -mt-10 relative z-20">
          {cwMovies.length > 0 && (
            <MovieCarousel
              title="Continue Watching"
              movies={cwMovies}
              showProgress
              progressData={progressData}
              onRemove={(movieId) => {
                removeWatchProgress(movieId);
                setContinueWatching((prev) => prev.filter((p) => p.movieId !== movieId));
              }}
            />
          )}

          {trending?.results && (
            <MovieCarousel title="Trending K-Dramas" movies={trending.results} linkTo="/kdrama" />
          )}
          {latest?.results && (
            <MovieCarousel title="Latest Episodes" movies={latest.results} linkTo="/kdrama" />
          )}
          {originals?.results && (
            <MovieCarousel title="Originals & Exclusives" movies={originals.results} linkTo="/kdrama" />
          )}
          {romance?.results && (
            <MovieCarousel title="Romance" movies={romance.results} linkTo="/kdrama" />
          )}
          {thriller?.results && (
            <MovieCarousel title="Thriller & Mystery" movies={thriller.results} linkTo="/kdrama" />
          )}
          {comedy?.results && (
            <MovieCarousel title="Comedy" movies={comedy.results} linkTo="/kdrama" />
          )}
          {kmovies?.results && (
            <MovieCarousel title="Korean Movies" movies={kmovies.results} linkTo="/kdrama" />
          )}
          {variety?.results && (
            <MovieCarousel title="Variety & Reality" movies={variety.results} linkTo="/kdrama" />
          )}
          {topRated?.results && (
            <MovieCarousel title="Top Rated" movies={topRated.results} linkTo="/kdrama" />
          )}
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default Index;
