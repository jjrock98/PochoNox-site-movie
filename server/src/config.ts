import 'dotenv/config';

const req = (k: string) => {
  const v = process.env[k]?.trim();
  if (!v) throw new Error(`Falta variable de entorno: ${k}`);
  return v;
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  tmdbKey: req('TMDB_API_KEY'),
  tmdbBase: process.env.TMDB_BASE_URL ?? 'https://api.themoviedb.org/3',
  imageBase: process.env.TMDB_IMAGE_BASE ?? 'https://image.tmdb.org/t/p',
  ttl: Number(process.env.CACHE_TTL_SECONDS ?? 600) * 1000,
  defaultLang: process.env.DEFAULT_LANGUAGE ?? 'es-MX',
  fallbackLang: process.env.FALLBACK_LANGUAGE ?? 'en-US',
};
