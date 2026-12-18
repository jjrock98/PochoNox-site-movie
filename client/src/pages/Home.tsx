import { useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import SideList from '../components/SideList';
import PosterCard from '../components/PosterCard';
import AdSlot from '../components/AdSlot';
import { useApi } from '../lib/api';
import type { Genre, Item, MediaType } from '../types';

const Title = ({ children }: { children: string }) => (
  <h2 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
    <span className="h-7 w-1.5 rounded-full bg-brand-500" />
    {children}
  </h2>
);

const Skeletons = () => (
  <>
    {Array.from({ length: 8 }).map((_, i) => (
      <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-zinc-200 dark:bg-navy-800" />
    ))}
  </>
);

const GRID = 'grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4';
const pillBtn =
  'shrink-0 rounded-full bg-brand-500 px-5 py-2 text-xs font-semibold uppercase text-white transition hover:bg-brand-600';

function Section({ title, path, type, more }: { title: string; path: string; type: MediaType; more: string }) {
  const { data, loading } = useApi<{ results: Item[] }>(path);
  return (
    <section className="mb-12">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Title>{title}</Title>
        <Link to={`/browse/${type}`} className={pillBtn}>{more}</Link>
      </div>
      <div className={GRID}>
        {loading ? <Skeletons /> : data?.results.slice(0, 8).map((i) => <PosterCard key={i.id} item={i} type={type} variant="grid" />)}
      </div>
    </section>
  );
}

function GenreExplorer() {
  const [type, setType] = useState<MediaType>('movie');
  const [genre, setGenre] = useState<number | null>(null);
  const genres = useApi<{ genres: Genre[] }>(`/genres/${type}`);
  const active = genre ?? genres.data?.genres[0]?.id;
  const activeName = genres.data?.genres.find((g) => g.id === active)?.name ?? '';
  const list = useApi<{ results: Item[] }>(active ? `/discover/${type}` : null, { genre: active });

  const switchType = (t: MediaType) => { setType(t); setGenre(null); };

  return (
    <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-white/10 dark:bg-navy-900/60 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Title>Explorar por género</Title>
        <div className="inline-flex rounded-full bg-zinc-200/70 p-1 dark:bg-navy-800">
          {(['movie', 'tv'] as const).map((t) => (
            <button key={t} onClick={() => switchType(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                type === t ? 'bg-brand-500 text-white shadow' : 'text-zinc-600 hover:text-brand-500 dark:text-zinc-300'
              }`}>
              {t === 'movie' ? 'Películas' : 'Series'}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {genres.data?.genres.map((g) => (
          <button key={g.id} onClick={() => setGenre(g.id)}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              g.id === active
                ? 'border-brand-500 bg-brand-500 text-white shadow'
                : 'border-zinc-300 text-zinc-700 hover:border-brand-500 hover:text-brand-500 dark:border-white/10 dark:text-zinc-300'
            }`}>
            {g.name}
          </button>
        ))}
      </div>

      <div className={GRID}>
        {list.loading || !active ? <Skeletons /> : list.data?.results.slice(0, 8).map((i) => (
          <PosterCard key={i.id} item={i} type={type} variant="grid" />
        ))}
      </div>

      {active && (
        <div className="mt-6 text-center">
          <Link to={`/browse/${type}?genre=${active}`} className={pillBtn}>Ver todo en {activeName}</Link>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <Hero />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <Section title="Películas Online" path="/movies/popular" type="movie" more="Más películas" />
          <AdSlot position="home-inline" className="mb-12" />
          <Section title="Series Online" path="/tv/popular" type="tv" more="Más series" />
          <GenreExplorer />
        </div>
        <aside>
          <SideList title="Películas populares" path="/movies/popular" type="movie" />
          <SideList title="Series populares" path="/tv/popular" type="tv" />
          <AdSlot position="sidebar" />
        </aside>
      </div>
    </main>
  );
}