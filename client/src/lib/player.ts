import type { MediaType } from '../types';

const BASE = (import.meta.env.VITE_PLAYER_BASE_URL as string).replace(/\/$/, '');
const AUTOPLAY = import.meta.env.VITE_PLAYER_AUTOPLAY === 'true';
const USE_IMDB = import.meta.env.VITE_PLAYER_USE_IMDB === 'true';

export const playerId = (tmdbId: number, imdbId?: string | null) =>
  USE_IMDB && imdbId && /^tt\d+$/.test(imdbId) ? imdbId : String(tmdbId);

export function playerUrl(type: MediaType, id: string, season = 1, episode = 1, autoplay = AUTOPLAY) {
  const sid = encodeURIComponent(id);
  const path = type === 'movie' ? `/movie/${sid}` : `/tv/${sid}/${season}/${episode}`;
  return `${BASE}${path}${autoplay ? '?autoplay=1' : ''}`;
}
