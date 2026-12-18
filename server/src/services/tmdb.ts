import { config } from '../config.js';
import { cached } from './cache.js';

type Params = Record<string, string | number | undefined>;
const TEXT_KEYS = ['title', 'name', 'overview', 'tagline'] as const;

export const LANGS = ['es-MX', 'es-ES', 'en-US'];
export const normLang = (l?: string) => (l && LANGS.includes(l) ? l : config.defaultLang);

async function tmdb<T = any>(path: string, params: Params = {}): Promise<T> {
  const url = new URL(config.tmdbBase + path);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  const key = url.toString(); // sin api_key en la clave de caché
  url.searchParams.set('api_key', config.tmdbKey);
  return cached(key, config.ttl, async () => {
    const r = await fetch(url);
    if (!r.ok) {
      const err: any = new Error(`TMDB ${r.status}`);
      err.status = r.status === 404 ? 404 : 502;
      throw err;
    }
    return r.json();
  });
}

const missing = (o: any) => TEXT_KEYS.some((k) => k in o && !o[k]);
const fill = (o: any, en: any) => {
  if (!en) return o;
  for (const k of TEXT_KEYS) if (k in o && !o[k] && en[k]) o[k] = en[k];
  return o;
};

/** Petición con fallback automático a en-US para títulos/sinopsis vacíos. */
export async function get<T = any>(path: string, lang: string, params: Params = {}): Promise<T> {
  const data: any = structuredClone(await tmdb(path, { ...params, language: lang }));
  if (lang === config.fallbackLang) return data;

  const list: any[] | undefined = Array.isArray(data.results) ? data.results : undefined;
  const nested: any[] = data.recommendations?.results ?? [];
  const needs = list ? list.some(missing) : missing(data) || nested.some(missing);
  if (!needs) return data;

  const en: any = await tmdb(path, { ...params, language: config.fallbackLang });
  if (list) {
    const map = new Map<number, any>((en.results ?? []).map((i: any) => [i.id, i]));
    list.forEach((i) => fill(i, map.get(i.id)));
  } else {
    fill(data, en);
    const m = new Map<number, any>((en.recommendations?.results ?? []).map((i: any) => [i.id, i]));
    nested.forEach((i) => fill(i, m.get(i.id)));
  }
  return data;
}

export { tmdb };
