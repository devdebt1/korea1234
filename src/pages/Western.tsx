import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroBanner } from "@/components/HeroBanner";
import { MovieCarousel } from "@/components/MovieCarousel";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { PageTransition } from "@/components/PageTransition";
import {
  fetchTrendingMovies,
  fetchTrendingTV,
  fetchPopularMovies,
  fetchTopRatedMovies,
  fetchNowPlayingMovies,
  fetchUpcomingMovies,
  discoverMovies,
  discoverTV,
} from "@/lib/tmdb";

const Western = () => {
  const { data: trending, isLoading } = useQuery({
    queryKey: ["western", "trending"],
    queryFn: () => fetchTrendingMovies("week"),
  });
  const { data: trendingTV } = useQuery({
    queryKey: ["western", "trending-tv"],
    queryFn: () => fetchTrendingTV("week"),
  });
  const { data: popular } = useQuery({
    queryKey: ["western", "popular"],
    queryFn: () => fetchPopularMovies(),
  });
  const { data: topRated } = useQuery({
    queryKey: ["western", "top"],
    queryFn: () => fetchTopRatedMovies(),
  });
  const { data: nowPlaying } = useQuery({
    queryKey: ["western", "now"],
    queryFn: () => fetchNowPlayingMovies(),
  });
  const { data: upcoming } = useQuery({
    queryKey: ["western", "upcoming"],
    queryFn: () => fetchUpcomingMovies(),
  });
  const { data: action } = useQuery({
    queryKey: ["western", "action"],
    queryFn: () => discoverMovies({ withGenres: "28", sortBy: "popularity.desc" }),
  });
  const { data: comedy } = useQuery({
    queryKey: ["western", "comedy"],
    queryFn: () => discoverMovies({ withGenres: "35", sortBy: "popularity.desc" }),
  });
  const { data: horror } = useQuery({
    queryKey: ["western", "horror"],
    queryFn: () => discoverMovies({ withGenres: "27", sortBy: "popularity.desc" }),
  });
  const { data: scifi } = useQuery({
    queryKey: ["western", "scifi"],
    queryFn: () => discoverMovies({ withGenres: "878", sortBy: "popularity.desc" }),
  });
  const { data: drama } = useQuery({
    queryKey: ["western", "drama"],
    queryFn: () => discoverMovies({ withGenres: "18", sortBy: "popularity.desc" }),
  });
  const { data: westernTV } = useQuery({
    queryKey: ["western", "tv-drama"],
    queryFn: () => discoverTV({ withGenres: "18", sortBy: "popularity.desc" }),
  });

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
        <Navbar />

        {trending?.results && <HeroBanner movies={trending.results} />}

        <main className="py-6 space-y-8">
          {isLoading && (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner size="lg" />
            </div>
          )}

          <div className="container mx-auto px-4 md:px-8 lg:px-12 -mb-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Western</p>
            <h1 className="text-2xl font-bold">Movies & TV beyond K-Drama</h1>
          </div>

          {trending?.results && (
            <MovieCarousel title="🔥 Trending Movies" movies={trending.results} linkTo="/trending" />
          )}
          {trendingTV?.results && (
            <MovieCarousel title="📺 Trending TV Shows" movies={trendingTV.results} linkTo="/trending" />
          )}
          {popular?.results && (
            <MovieCarousel title="Popular Movies" movies={popular.results} linkTo="/movies" />
          )}
          {topRated?.results && (
            <MovieCarousel title="🏆 Top Rated" movies={topRated.results} linkTo="/movies" />
          )}
          {nowPlaying?.results && (
            <MovieCarousel title="In Theaters Now" movies={nowPlaying.results} linkTo="/movies" />
          )}
          {action?.results && (
            <MovieCarousel title="💥 Action" movies={action.results} linkTo="/genre/28" />
          )}
          {comedy?.results && (
            <MovieCarousel title="😂 Comedy" movies={comedy.results} linkTo="/genre/35" />
          )}
          {horror?.results && (
            <MovieCarousel title="👻 Horror" movies={horror.results} linkTo="/genre/27" />
          )}
          {scifi?.results && (
            <MovieCarousel title="🚀 Sci-Fi" movies={scifi.results} linkTo="/genre/878" />
          )}
          {drama?.results && (
            <MovieCarousel title="🎭 Drama" movies={drama.results} linkTo="/genre/18" />
          )}
          {westernTV?.results && (
            <MovieCarousel title="TV Dramas" movies={westernTV.results} linkTo="/genres" />
          )}
          {upcoming?.results && (
            <MovieCarousel title="📅 Coming Soon" movies={upcoming.results} linkTo="/coming-soon" />
          )}
        </main>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default Western;
