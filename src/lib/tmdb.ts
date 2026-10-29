import { supabase } from "@/integrations/supabase/client";
import { releaseBounds, selectHomeReleases, type ReleaseWindow } from "./homeReleases";

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export interface Movie {
  id: number;
  title: string;
  name?: string; // For TV shows
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  first_air_date?: string; // For TV shows
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  original_language: string;
  media_type?: "movie" | "tv" | "person";
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
  original_language: string;
  media_type: "tv";
}

export interface ReleaseDateResult {
  iso_3166_1: string;
  release_dates: {
    certification: string;
    type: number;
  }[];
}

export interface MovieDetails extends Movie {
  runtime: number;
  genres: Genre[];
  tagline: string;
  status: string;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  videos?: { results: Video[] };
  credits?: { cast: Cast[]; crew: Crew[] };
  release_dates?: { results: ReleaseDateResult[] };
}

export interface ContentRating {
  iso_3166_1: string;
  rating: string;
}

export interface TVDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genres: Genre[];
  tagline: string;
  status: string;
  number_of_seasons: number;
  number_of_episodes: number;
  episode_run_time: number[];
  production_companies: { id: number; name: string; logo_path: string | null }[];
  videos?: { results: Video[] };
  credits?: { cast: Cast[]; crew: Crew[] };
  seasons: TVSeason[];
  content_ratings?: { results: ContentRating[] };
}

export interface TVSeason {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date: string;
  poster_path: string | null;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface Crew {
  id: number;
  name: string;
  job: string;
  profile_path: string | null;
}

export interface MoviesResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke('tmdb-proxy', {
    body: { endpoint, params },
  });

  if (error) {
    console.error('TMDB proxy error:', error);
    throw new Error('Failed to fetch from TMDB');
  }

  if (data.error) {
    throw new Error(data.error);
  }

  return data as T;
}

export const getImageUrl = (path: string | null, size: "w200" | "w300" | "w500" | "w780" | "original" = "w500"): string => {
  if (!path) return "";
  return `${IMAGE_BASE_URL}/${size}${path}`;
};

export interface EmbedServer {
  id: string;
  name: string;
  hasSubtitles: boolean;
  description: string;
  externalOnly?: boolean;
  movieTemplate?: string;
  tvTemplate?: string;
}

export const EMBED_SERVERS: EmbedServer[] = [
  {
    id: "vidfast",
    name: "VidFast (Ad-Free)",
    hasSubtitles: true,
    description: "No ads, no popups — sandboxed player",
    movieTemplate: "https://vidfast.pro/movie/{tmdbId}?autoPlay=false",
    tvTemplate: "https://vidfast.pro/tv/{tmdbId}/{season}/{episode}?autoPlay=false",
  },
  {
    id: "vidlink",
    name: "VidLink (HD)",
    hasSubtitles: true,
    description: "Primary embedded player",
  },
  ...[
    {
      id: "authorized-1",
      name: import.meta.env.VITE_AUTHORIZED_SERVER_1_NAME || "Authorized Source 1",
      hasSubtitles: true,
      description: "Configured licensed playback source",
      movieTemplate: import.meta.env.VITE_AUTHORIZED_MOVIE_EMBED_1,
      tvTemplate: import.meta.env.VITE_AUTHORIZED_TV_EMBED_1,
    },
    {
      id: "authorized-2",
      name: import.meta.env.VITE_AUTHORIZED_SERVER_2_NAME || "Authorized Source 2",
      hasSubtitles: true,
      description: "Configured licensed playback source",
      movieTemplate: import.meta.env.VITE_AUTHORIZED_MOVIE_EMBED_2,
      tvTemplate: import.meta.env.VITE_AUTHORIZED_TV_EMBED_2,
    },
  ].filter((server) => server.movieTemplate || server.tvTemplate),
  {
    id: "official-options",
    name: "Official Watch Options",
    hasSubtitles: false,
    description: "Open legal provider availability in a new tab",
    externalOnly: true,
  },
];


// VidLink theme params keep the embedded player on-brand with the site.
const VIDLINK_PARAMS = "primaryColor=ec4899&secondaryColor=f9a8d4&iconColor=ffffff&title=true&poster=true&autoplay=false";

const fillEmbedTemplate = (template: string, id: number, season: number, episode: number) => {
  return template
    .replace(/\{id\}/g, String(id))
    .replace(/\{tmdbId\}/g, String(id))
    .replace(/\{season\}/g, String(season))
    .replace(/\{episode\}/g, String(episode));
};

export const getEmbedUrl = (
  id: number,
  type: "movie" | "tv" = "movie",
  season?: number,
  episode?: number,
  serverId: string = "vidlink"
): string => {
  const s = season ?? 1;
  const e = episode ?? 1;
  const server = EMBED_SERVERS.find((item) => item.id === serverId) || EMBED_SERVERS[0];

  if (server.externalOnly) {
    return `https://www.themoviedb.org/${type}/${id}/watch`;
  }

  const template = type === "tv" ? server.tvTemplate : server.movieTemplate;
  if (template) return fillEmbedTemplate(template, id, s, e);

  return type === "tv"
    ? `https://vidlink.pro/tv/${id}/${s}/${e}?${VIDLINK_PARAMS}`
    : `https://vidlink.pro/movie/${id}?${VIDLINK_PARAMS}`;
};

export const fetchPopularMovies = async (page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/movie/popular', { language: 'en-US', page: String(page) });
};

export const fetchTrendingMovies = async (timeWindow: "day" | "week" = "week"): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>(`/trending/movie/${timeWindow}`);
};

export const fetchTopRatedMovies = async (page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/movie/top_rated', { language: 'en-US', page: String(page) });
};

export const fetchUpcomingMovies = async (page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/movie/upcoming', { language: 'en-US', page: String(page) });
};

export const fetchNowPlayingMovies = async (page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/movie/now_playing', { language: 'en-US', page: String(page) });
};

export const fetchMoviesByGenre = async (genreId: number, page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/discover/movie', {
    language: 'en-US',
    with_genres: String(genreId),
    page: String(page),
    sort_by: 'popularity.desc'
  });
};

export const fetchGenres = async (): Promise<{ genres: Genre[] }> => {
  return tmdbFetch<{ genres: Genre[] }>('/genre/movie/list', { language: 'en-US' });
};

export const fetchMovieDetails = async (movieId: number): Promise<MovieDetails> => {
  return tmdbFetch<MovieDetails>(`/movie/${movieId}`, { 
    language: 'en-US',
    append_to_response: 'videos,credits,release_dates'
  });
};

// Check if movie has 18+ certification (R, NC-17, X, 18, etc.)
export const isAdultRated = (movie: MovieDetails): boolean => {
  // If explicitly marked as adult, return true
  if (movie.adult) return true;
  
  // Check release_dates for certifications
  if (!movie.release_dates?.results) return false;
  
  // Adult certifications by country
  const adultCertifications: Record<string, string[]> = {
    US: ['R', 'NC-17', 'X', 'NR'], // NR often means unrated adult content
    GB: ['18', 'R18'],
    DE: ['18', 'FSK 18'],
    FR: ['18', '-18'],
    AU: ['R18+', 'X18+'],
    BR: ['18'],
    CA: ['R', '18A', '18+'],
    IN: ['A'],
    IT: ['VM18'],
    JP: ['R18+'],
    KR: ['18'],
    MX: ['D'],
    NL: ['18'],
    ES: ['18'],
  };
  
  // Check US first, then other countries
  const priorityCountries = ['US', 'GB', 'CA', 'AU', 'DE', 'FR'];
  
  for (const country of priorityCountries) {
    const countryResult = movie.release_dates.results.find(r => r.iso_3166_1 === country);
    if (countryResult) {
      const certs = adultCertifications[country] || [];
      const hasCert = countryResult.release_dates.some(rd => 
        certs.includes(rd.certification)
      );
      if (hasCert) return true;
    }
  }
  
  // Also check any other country for adult certification
  for (const result of movie.release_dates.results) {
    const certs = adultCertifications[result.iso_3166_1] || [];
    if (result.release_dates.some(rd => certs.includes(rd.certification))) {
      return true;
    }
  }
  
  return false;
};

export const searchMovies = async (query: string, page = 1): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>('/search/movie', {
    language: 'en-US',
    query: encodeURIComponent(query),
    page: String(page)
  });
};

export const searchMulti = async (query: string, page = 1): Promise<MoviesResponse> => {
  const data = await tmdbFetch<MoviesResponse>('/search/multi', {
    language: 'en-US',
    query: encodeURIComponent(query),
    page: String(page)
  });
  
  // Filter out person results and normalize TV shows to look like movies
  const filteredResults = data.results
    .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
    .map((item: any) => ({
      ...item,
      title: item.title || item.name,
      release_date: item.release_date || item.first_air_date,
    }));
  
  return {
    ...data,
    results: filteredResults,
  };
};

export const fetchTVDetails = async (tvId: number): Promise<TVDetails> => {
  return tmdbFetch<TVDetails>(`/tv/${tvId}`, { 
    language: 'en-US',
    append_to_response: 'videos,credits,content_ratings'
  });
};

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
}

export interface WatchProviderRegion {
  link?: string;
  flatrate?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
}

export interface WatchProvidersResponse {
  id: number;
  results: Record<string, WatchProviderRegion>;
}

export const fetchWatchProviders = async (
  mediaType: "movie" | "tv",
  id: number
): Promise<WatchProvidersResponse> => {
  return tmdbFetch<WatchProvidersResponse>(`/${mediaType}/${id}/watch/providers`);
};



// Check if TV show has 18+ content rating
export const isTVAdultRated = (tvShow: TVDetails): boolean => {
  if (!tvShow.content_ratings?.results) return false;
  
  // Adult TV ratings by country
  const adultTVRatings: Record<string, string[]> = {
    US: ['TV-MA'],
    GB: ['18', 'R18'],
    DE: ['18', '16'],
    FR: ['18', '-18'],
    AU: ['MA15+', 'R18+', 'X18+'],
    BR: ['18'],
    CA: ['18+', 'A'],
    ES: ['18'],
    IT: ['VM18'],
    JP: ['R18+'],
    KR: ['18'],
    NL: ['18'],
  };
  
  // Check US first, then other countries
  const priorityCountries = ['US', 'GB', 'CA', 'AU', 'DE', 'FR'];
  
  for (const country of priorityCountries) {
    const countryRating = tvShow.content_ratings.results.find(r => r.iso_3166_1 === country);
    if (countryRating) {
      const ratings = adultTVRatings[country] || [];
      if (ratings.includes(countryRating.rating)) {
        return true;
      }
    }
  }
  
  // Also check any other country
  for (const result of tvShow.content_ratings.results) {
    const ratings = adultTVRatings[result.iso_3166_1] || [];
    if (ratings.includes(result.rating)) {
      return true;
    }
  }
  
  return false;
};

export const fetchSimilarTV = async (tvId: number): Promise<MoviesResponse> => {
  const data = await tmdbFetch<any>(`/tv/${tvId}/similar`, { language: 'en-US' });
  return {
    ...data,
    results: data.results.map((item: any) => ({
      ...item,
      title: item.name,
      release_date: item.first_air_date,
      media_type: 'tv',
    })),
  };
};

export const fetchSimilarMovies = async (movieId: number): Promise<MoviesResponse> => {
  return tmdbFetch<MoviesResponse>(`/movie/${movieId}/similar`, { language: 'en-US' });
};

export const discoverMovies = async (params: {
  page?: number;
  sortBy?: string;
  year?: number;
  voteAverageGte?: number;
  withGenres?: string;
  withKeywords?: string;
}): Promise<MoviesResponse> => {
  const queryParams: Record<string, string> = {
    language: 'en-US',
    page: String(params.page || 1),
    sort_by: params.sortBy || 'popularity.desc',
  };

  if (params.year) queryParams.year = String(params.year);
  if (params.voteAverageGte) queryParams['vote_average.gte'] = String(params.voteAverageGte);
  if (params.withGenres) queryParams.with_genres = params.withGenres;
  if (params.withKeywords) queryParams.with_keywords = params.withKeywords;

  return tmdbFetch<MoviesResponse>('/discover/movie', queryParams);
};

// Fetch trending TV shows
export const fetchTrendingTV = async (timeWindow: "day" | "week" = "week"): Promise<MoviesResponse> => {
  const data = await tmdbFetch<any>(`/trending/tv/${timeWindow}`);
  return {
    ...data,
    results: data.results.map((item: any) => ({
      ...item,
      title: item.name,
      release_date: item.first_air_date,
      media_type: 'tv' as const,
    })),
  };
};

// Fetch trending all (movies + TV)
export const fetchTrendingAll = async (timeWindow: "day" | "week" = "week"): Promise<MoviesResponse> => {
  const data = await tmdbFetch<any>(`/trending/all/${timeWindow}`);
  return {
    ...data,
    results: data.results
      .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item: any) => ({
        ...item,
        title: item.title || item.name,
        release_date: item.release_date || item.first_air_date,
      })),
  };
};

// Discover TV shows
export const discoverTV = async (params: {
  page?: number;
  sortBy?: string;
  withGenres?: string;
  withKeywords?: string;
}): Promise<MoviesResponse> => {
  const queryParams: Record<string, string> = {
    language: 'en-US',
    page: String(params.page || 1),
    sort_by: params.sortBy || 'popularity.desc',
  };

  if (params.withGenres) queryParams.with_genres = params.withGenres;
  if (params.withKeywords) queryParams.with_keywords = params.withKeywords;

  const data = await tmdbFetch<any>('/discover/tv', queryParams);
  return {
    ...data,
    results: data.results.map((item: any) => ({
      ...item,
      title: item.name,
      release_date: item.first_air_date,
      media_type: 'tv' as const,
    })),
  };
};

// K-drama helpers (Korean TV)
export const fetchKDramas = async (
  sortBy: string = "popularity.desc",
  page = 1,
  extraGenres?: string,
  releaseWindow?: ReleaseWindow
): Promise<MoviesResponse> => {
  const params: Record<string, string> = {
    language: "en-US",
    page: String(page),
    sort_by: sortBy,
    with_origin_country: "KR",
    with_original_language: "ko",
  };
  if (extraGenres) params.with_genres = extraGenres;
  if (releaseWindow) {
    const { from, to } = releaseBounds(releaseWindow);
    params["first_air_date.gte"] = from;
    params["first_air_date.lte"] = to;
    params.include_null_first_air_dates = "false";
  }
  const data = await tmdbFetch<any>("/discover/tv", params);
  const results: Movie[] = data.results.map((item: any) => ({
    ...item,
    title: item.name,
    release_date: item.first_air_date,
    media_type: "tv" as const,
  }));
  return {
    ...data,
    results: releaseWindow ? selectHomeReleases(results, releaseWindow) : results,
  };
};

// K-movies (Korean cinema)
export const fetchKMovies = async (
  sortBy: string = "popularity.desc",
  page = 1,
  releaseWindow?: ReleaseWindow
): Promise<MoviesResponse> => {
  const params: Record<string, string> = {
    language: "en-US",
    page: String(page),
    sort_by: sortBy,
    with_origin_country: "KR",
    with_original_language: "ko",
  };
  if (releaseWindow) {
    const { from, to } = releaseBounds(releaseWindow);
    params["primary_release_date.gte"] = from;
    params["primary_release_date.lte"] = to;
  }
  const data = await tmdbFetch<MoviesResponse>("/discover/movie", params);
  return { ...data, results: releaseWindow ? selectHomeReleases(data.results, releaseWindow) : data.results };
};

// TV Genres
export const fetchTVGenres = async (): Promise<{ genres: Genre[] }> => {
  return tmdbFetch<{ genres: Genre[] }>('/genre/tv/list', { language: 'en-US' });
};

// Fetch movie videos for previews
export const fetchMovieVideos = async (movieId: number): Promise<{ results: Video[] }> => {
  return tmdbFetch<{ results: Video[] }>(`/movie/${movieId}/videos`, { language: 'en-US' });
};

// Fetch TV videos for previews
export const fetchTVVideos = async (tvId: number): Promise<{ results: Video[] }> => {
  return tmdbFetch<{ results: Video[] }>(`/tv/${tvId}/videos`, { language: 'en-US' });
};
