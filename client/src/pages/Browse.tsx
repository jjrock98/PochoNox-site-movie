import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import PosterCard from '../components/PosterCard';
import { api, useApi } from '../lib/api';
import { useLang } from '../hooks/useLang';
import type { Genre, Item, MediaType } from '../types';

function BrowseList({ type, genre }: { type: MediaType; genre?: number }) {
  const { lang } = useLang();
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(true);
  const genres = useApi<{ genres: Genre[] }>(genre ? `/genres/${type}` : null);
  const genreName = genres.data?.genres.find((g) => g.id === genre)?.name;

  useEffect(() => {
    let off = false;
    setLoading(true);
    const path = genre ? `/discover/${type}` : `/${type === 'movie' ? 'movies' : 'tv'}/popular`;
    api<{ results: Item[] }>(path, lang, { page, genre })
      .then((d) => {
        if (off) return;
        setItems((prev) => {
          const seen = new Set(prev.map((i) => i.id));
          return [...prev, ...d.results.filter((i) => !seen.has(i.id))];
        });
        setMore(d.results.length > 0 && page < 50);
      })
      .catch(() => !off && setMore(false))
      .finally(() => !off && setLoading(false));
    return () => { off = true; };
  }, [type, genre, lang, page]);

  const base = type === 'movie' ? 'Películas Online' : 'Series Online';

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 flex items-center gap-3 text-3xl font-bold">
        <span className="h-8 w-1.5 rounded-full bg-brand-500" />
        {genreName ? `${base} · ${genreName}` : base}
      </h1>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((i) => <PosterCard key={i.id} item={i} type={type} variant="grid" />)}
      </div>
      {loading && <p className="mt-6 text-center text-sm text-zinc-500">Cargando…</p>}
      {!loading && more && (
        <div className="mt-8 text-center">
          <button onClick={() => setPage((p) => p + 1)}
            className="rounded-full bg-brand-500 px-8 py-3 text-sm font-semibold uppercase text-white transition hover:bg-brand-600">
            Cargar más
          </button>
        </div>
      )}
    </main>
  );
}

export default function Browse() {
  const { type } = useParams();
  const [sp] = useSearchParams();
  const { lang } = useLang();
  const t: MediaType = type === 'tv' ? 'tv' : 'movie';
  const raw = sp.get('genre') ?? '';
  const genre = /^\d{1,5}$/.test(raw) ? Number(raw) : undefined;
  return <BrowseList key={`${t}-${genre ?? 'all'}-${lang}`} type={t} genre={genre} />;
}