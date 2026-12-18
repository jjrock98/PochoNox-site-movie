import { Router, Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import { get, tmdb, normLang } from '../services/tmdb.js';
import { bad, oneOf, optInt, optNum, optStr, reqId } from '../validate.js';

export const router = Router();

const TYPES = ['movie', 'tv'] as const;

const h = (fn: (req: Request) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => {
  fn(req).then((d) => res.json(d)).catch(next);
};

const lang = (req: Request) => normLang(typeof req.query.lang === 'string' ? req.query.lang : undefined);
const page = (req: Request) => optInt(req.query.page, 1, 500) ?? 1;
const type = (v: unknown) => {
  const t = oneOf(v, TYPES);
  if (!t) throw bad();
  return t;
};

router.get('/config', (_q, res) => res.json({ imageBase: config.imageBase }));

router.get('/trending', h(async (req) => get('/trending/all/week', lang(req), { page: page(req) })));
router.get('/movies/popular', h(async (req) => get('/movie/popular', lang(req), { page: page(req) })));
router.get('/tv/popular', h(async (req) => get('/tv/popular', lang(req), { page: page(req) })));

router.get('/genres/:type', h(async (req) => get(`/genre/${type(req.params.type)}/list`, lang(req))));

// Exploración por género: /discover/movie?genre=28&page=1
router.get('/discover/:type', h(async (req) =>
  get(`/discover/${type(req.params.type)}`, lang(req), {
    with_genres: optInt(req.query.genre, 1, 99999),
    sort_by: 'popularity.desc',
    page: page(req),
  }),
));

// Búsqueda multi-tipo: /search?q=..&genre=..&year=..&rating=..&type=movie|tv
router.get('/search', h(async (req) => {
  const q = optStr(req.query.q, 100)?.trim();
  if (!q) return { results: [] };
  const l = lang(req);
  const year = optInt(req.query.year, 1870, 2100);
  const genre = optInt(req.query.genre, 1, 99999);
  const rating = optNum(req.query.rating, 0, 10) ?? 0;
  const only = req.query.type === undefined || req.query.type === '' ? undefined : type(req.query.type);

  const types = TYPES.filter((t) => !only || only === t);
  const batches = await Promise.all(
    types.map(async (t) => {
      const yearParam = year ? (t === 'movie' ? { primary_release_year: year } : { first_air_date_year: year }) : {};
      const d = await get(`/search/${t}`, l, { query: q, page: page(req), ...yearParam });
      return d.results.map((r: any) => ({ ...r, media_type: t }));
    }),
  );
  const results = batches
    .flat()
    .filter((r: any) => (!genre || r.genre_ids?.includes(genre)) && (r.vote_average ?? 0) >= rating)
    .sort((a: any, b: any) => b.popularity - a.popularity);
  return { results };
}));

const pickTrailer = (videos: any[] = [], l: string) => {
  const yt = videos.filter((v) => v.site === 'YouTube');
  const score = (v: any) =>
    (v.type === 'Trailer' ? 4 : v.type === 'Teaser' ? 1 : 0) + (v.official ? 2 : 0) + (v.iso_639_1 === l.slice(0, 2) ? 1 : 0);
  return yt.sort((a, b) => score(b) - score(a))[0]?.key ?? null;
};

// Detalle: /detail/movie/603 | /detail/tv/1399  (id TMDB numérico)
router.get('/detail/:type/:id', h(async (req) => {
  const t = type(req.params.type);
  const id = reqId(req.params.id);
  const l = lang(req);

  const d = await get(`/${t}/${id}`, l, {
    append_to_response: 'credits,videos,recommendations,external_ids',
    include_video_language: `${l.slice(0, 2)},en`,
  });

  const collection = d.belongs_to_collection ? await get(`/collection/${d.belongs_to_collection.id}`, l) : null;

  return {
    ...d,
    media_type: t,
    imdb_id: d.imdb_id ?? d.external_ids?.imdb_id ?? null,
    cast: (d.credits?.cast ?? []).slice(0, 20),
    trailerKey: pickTrailer(d.videos?.results, l),
    recommendations: d.recommendations?.results ?? [],
    collection,
    credits: undefined,
    videos: undefined,
  };
}));

// Episodios: /tv/1399/season/1
router.get('/tv/:id/season/:n', h(async (req) => {
  const id = reqId(req.params.id);
  const n = optInt(req.params.n, 0, 200);
  if (n === undefined) throw bad();
  return get(`/tv/${id}/season/${n}`, lang(req));
}));

// Resolver IMDb -> TMDB: /find/tt0133093
router.get('/find/:imdbId', h(async (req) => {
  const { imdbId } = req.params;
  if (!/^tt\d{7,10}$/.test(imdbId)) throw bad();
  const d = await tmdb('/find/' + imdbId, { external_source: 'imdb_id' });
  return { movie: d.movie_results?.[0] ?? null, tv: d.tv_results?.[0] ?? null };
}));
