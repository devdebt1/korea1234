import { Link } from "react-router-dom";
import { ArrowUpRight, Users, Sparkles } from "lucide-react";
import { ContinueWatching } from "@/components/home/ContinueWatching";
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
import { UpcomingReleases } from "@/components/home/UpcomingReleases";
import { releaseDate } from "@/lib/homeReleases";

const Index = () => {
  const { data: trending, isLoading } = useQuery({
    queryKey: ["kdrama-home", "recent", "trending"],
    queryFn: () => fetchKDramas("popularity.desc", 1, undefined, "recent"),
  });
  const { data: latest } = useQuery({
    queryKey: ["kdrama-home", "recent", "latest"],
    queryFn: () => fetchKDramas("first_air_date.desc", 1, undefined, "recent"),
  });
  const { data: originals } = useQuery({
    queryKey: ["kdrama-home", "recent", "originals"],
    queryFn: () => fetchKDramas("vote_average.desc", 1, undefined, "recent"),
  });
  const { data: romance } = useQuery({
    queryKey: ["kdrama-home", "recent", "romance"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "10749", "recent"),
  });
  const { data: thriller } = useQuery({
    queryKey: ["kdrama-home", "recent", "thriller"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "9648,80", "recent"),
  });
  const { data: comedy } = useQuery({
    queryKey: ["kdrama-home", "recent", "comedy"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "35", "recent"),
  });
  const { data: kmovies } = useQuery({
    queryKey: ["kdrama-home", "recent", "movies"],
    queryFn: () => fetchKMovies("popularity.desc", 1, "recent"),
  });
  const { data: variety } = useQuery({
    queryKey: ["kdrama-home", "recent", "variety"],
    queryFn: () => fetchKDramas("popularity.desc", 1, "10764", "recent"),
  });
  const { data: topRated } = useQuery({
    queryKey: ["kdrama-home", "recent", "top"],
    queryFn: () => fetchKDramas("vote_count.desc", 1, undefined, "recent"),
  });
  const { data: upcoming } = useQuery({
    queryKey: ["kdrama-home", "upcoming"],
    queryFn: async () => {
      const [series, movies] = await Promise.all([
        fetchKDramas("first_air_date.asc", 1, undefined, "upcoming"),
        fetchKMovies("primary_release_date.asc", 1, "upcoming"),
      ]);
      return [...series.results, ...movies.results]
        .sort((a, b) => releaseDate(a).localeCompare(releaseDate(b)))
        .slice(0, 20);
    },
  });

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

        <main className="pb-8 space-y-10 -mt-4 relative z-20">
          <ContinueWatching />
          <div className="px-5 md:px-10 lg:px-16 flex flex-wrap gap-2 items-center"><span className="text-xs text-muted-foreground mr-4">Find your mood</span>{[{label:"All stories",path:"/"},{label:"Romance",path:"/genre/10749"},{label:"Thrillers",path:"/genre/53"},{label:"Comedy",path:"/genre/35"},{label:"Coming soon",path:"/coming-soon"}].map((item,i)=><Link key={item.path} to={item.path} className={i===0 ? "rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-semibold" : "rounded-full border border-border px-5 py-2 text-xs text-muted-foreground hover:text-foreground"}>{item.label}</Link>)}</div>
          {trending?.results && (
            <MovieCarousel title="Your next binge" movies={trending.results} linkTo="/kdrama" />
          )}
          {latest?.results && (
            <MovieCarousel title="Fresh off the screen" movies={latest.results} linkTo="/kdrama" />
          )}
          {upcoming && <UpcomingReleases movies={upcoming} />}
          {originals?.results && (
            <MovieCarousel title="Critically acclaimed" movies={originals.results} linkTo="/kdrama" />
          )}
          <section className="mx-5 md:mx-10 lg:mx-16 rounded-xl border border-primary/20 bg-gradient-to-r from-primary/10 to-card p-7 md:p-10 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between"><div className="flex gap-5"><div className="p-4 rounded-xl bg-primary/10 text-primary"><Users className="h-7 w-7" /></div><div><p className="text-primary text-[10px] uppercase tracking-[.22em] mb-2">Better together</p><h2 className="text-2xl font-display font-bold">Same movie. Your people.</h2><p className="text-sm text-muted-foreground mt-2">Private watch rooms, live chat, and a seat for every friend.</p></div></div><Link to="/parties" className="flex items-center gap-3 whitespace-nowrap bg-primary text-primary-foreground px-5 py-3 rounded-md text-sm font-semibold">Start a watch party<ArrowUpRight className="h-4 w-4" /></Link></section>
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
