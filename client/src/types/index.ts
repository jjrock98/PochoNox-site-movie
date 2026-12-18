export type MediaType = 'movie' | 'tv';

export interface Item {
  id: number;
  media_type?: MediaType;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  overview?: string;
}

export interface Genre { id: number; name: string }

export interface Detail extends Item {
  media_type: MediaType;
  genres: Genre[];
  runtime?: number;
  number_of_seasons?: number;
  seasons?: { season_number: number; episode_count: number; name: string }[];
  tagline?: string;
  imdb_id: string | null;
  cast: { id: number; name: string; character: string; profile_path: string | null }[];
  trailerKey: string | null;
  recommendations: Item[];
  collection: { id: number; name: string; parts: Item[] } | null;
}
