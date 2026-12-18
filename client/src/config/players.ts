export const SERVER_STORAGE_KEY = 'pochonox_player_server';

export interface PlayerServer {
  id: string;
  name: string;
  movieUrl: (tmdbId: number, imdbId?: string | null) => string;
  tvUrl: (tmdbId: number, season: number, episode: number, imdbId?: string | null) => string;
}

interface Raw { id?: string; name?: string; enabled?: boolean; movie?: string; tv?: string }

const ID_RE = /^[\w-]{1,32}$/;
const IMDB_RE = /^tt\d+$/;
const env = () => import.meta.env as Record<string, string | undefined>;

/** Plantillas https con {id}; las de series, además {season} y {episode}. */
const validTemplates = (r: Raw) =>
  typeof r.movie === 'string' && typeof r.tv === 'string' &&
  r.movie.startsWith('https://') && r.tv.startsWith('https://') &&
  r.movie.includes('{id}') && r.tv.includes('{id}') &&
  r.tv.includes('{season}') && r.tv.includes('{episode}');

function build(r: Required<Pick<Raw, 'id' | 'name' | 'movie' | 'tv'>>): PlayerServer {
  const e = env();
  const autoplay = e.VITE_PLAYER_AUTOPLAY === 'true';
  const useImdb = e.VITE_PLAYER_USE_IMDB === 'true';

  const fill = (tpl: string, v: Record<string, string | number>) =>
    tpl.replace(/\{(id|season|episode)\}/g, (_, k: string) => encodeURIComponent(String(v[k])));
  const finish = (u: string) => {
    if (!autoplay) return u;
    const url = new URL(u);
    url.searchParams.set('autoplay', '1');
    return url.toString();
  };
  const pick = (tmdbId: number, imdbId?: string | null) =>
    useImdb && imdbId && IMDB_RE.test(imdbId) ? imdbId : String(tmdbId);

  return {
    id: r.id,
    name: r.name,
    movieUrl: (tmdbId, imdbId) => finish(fill(r.movie, { id: pick(tmdbId, imdbId) })),
    tvUrl: (tmdbId, season, episode, imdbId) =>
      finish(fill(r.tv, { id: pick(tmdbId, imdbId), season, episode })),
  };
}

/**
 * Servidores activos, en orden de prioridad.
 * 1) VITE_PLAYER_SERVERS (JSON). 2) Fallback: VITE_PLAYER_BASE_URL con /movie/{id} y /tv/{id}/{season}/{episode}.
 */
export function getServers(): PlayerServer[] {
  const e = env();
  const out: PlayerServer[] = [];

  const raw = e.VITE_PLAYER_SERVERS?.trim();
  if (raw) {
    try {
      const list: unknown = JSON.parse(raw);
      if (Array.isArray(list)) {
        (list as Raw[]).forEach((r, i) => {
          if (!r || typeof r !== 'object' || r.enabled === false || !validTemplates(r)) return;
          const id = r.id ?? `s${i + 1}`;
          if (!ID_RE.test(id) || out.some((s) => s.id === id)) return;
          out.push(build({ id, name: (r.name ?? `Servidor ${i + 1}`).slice(0, 30), movie: r.movie!, tv: r.tv! }));
        });
      }
    } catch { /* JSON inválido → fallback */ }
  }

  const base = e.VITE_PLAYER_BASE_URL?.trim().replace(/\/$/, '');
  if (!out.length && base && base.startsWith('https://')) {
    out.push(build({ id: 's1', name: 'Servidor 1', movie: `${base}/movie/{id}`, tv: `${base}/tv/{id}/{season}/{episode}` }));
  }
  return out;
}