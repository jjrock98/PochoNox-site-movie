import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PosterCard from '../components/PosterCard';
import { useApi } from '../lib/api';
import type { Genre, Item } from '../types';

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1949 }, (_, i) => THIS_YEAR - i);
const field =
  'rounded-full border border-zinc-300 bg-transparent px-4 py-1.5 text-sm outline-none transition hover:border-brand-500 focus:border-brand-500 dark:border-white/10';

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const type = sp.get('type') ?? '';
  const genre = sp.get('genre') ?? '';
  const year = sp.get('year') ?? '';
  const rating = sp.get('rating') ?? '';

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    v ? n.set(k, v) : n.delete(k);
    setSp(n, { replace: true });
  };

  const mg = useApi<{ genres: Genre[] }>('/genres/movie');
  const tg = useApi<{ genres: Genre[] }>('/genres/tv');
  const genres = useMemo(() => {
    const m = new Map<number, Genre>();
    [...(mg.data?.genres ?? []), ...(tg.data?.genres ?? [])].forEach((g) => m.set(g.id, g));
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [mg.data, tg.data]);

  const res = useApi<{ results: Item[] }>(q ? '/search' : null, { q, type, genre, year, rating });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-5 flex items-center gap-3 text-2xl font-bold sm:text-3xl">
        <span className="h-7 w-1.5 rounded-full bg-brand-500" />
        {q ? <>Resultados para “{q}”</> : 'Buscar'}
      </h1>

      <div className="mb-6 flex flex-wrap gap-2">
        <select className={field} value={type} onChange={(e) => set('type', e.target.value)}>
          <option value="">Todo</option><option value="movie">Películas</option><option value="tv">Series</option>
        </select>
        <select className={field} value={genre} onChange={(e) => set('genre', e.target.value)}>
          <option value="">Género</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <select className={field} value={year} onChange={(e) => set('year', e.target.value)}>
          <option value="">Año</option>
          {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select className={field} value={rating} onChange={(e) => set('rating', e.target.value)}>
          <option value="">Calificación</option>
          {[5, 6, 7, 8].map((r) => <option key={r} value={r}>{r}+ ★</option>)}
        </select>
      </div>

      {!q && <p className="text-sm text-zinc-500">Escribí en el buscador de arriba para encontrar películas y series.</p>}
      {res.loading && <p className="text-sm text-zinc-500">Buscando…</p>}
      {res.error && <p className="text-sm text-red-500">Error al buscar.</p>}
      {q && !res.loading && !res.error && !res.data?.results.length && (
        <p className="text-sm text-zinc-500">Sin resultados.</p>
      )}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {res.data?.results.map((i) => <PosterCard key={`${i.media_type}-${i.id}`} item={i} variant="grid" />)}
      </div>
    </main>
  );
}