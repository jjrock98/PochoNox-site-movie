import { useState } from 'react';
import { ApiRow } from '../components/Row';
import AdSlot from '../components/AdSlot';
import { useApi } from '../lib/api';
import type { Genre, MediaType } from '../types';

function GenreExplorer() {
  const [type, setType] = useState<MediaType>('movie');
  const [genre, setGenre] = useState<number | null>(null);
  const { data } = useApi<{ genres: Genre[] }>(`/genres/${type}`);
  const active = genre ?? data?.genres[0]?.id;
  const name = data?.genres.find((g) => g.id === active)?.name ?? '';

  const pill = (on: boolean) =>
    `rounded-full px-3 py-1 text-sm ${on ? 'bg-red-600 text-white' : 'bg-zinc-200 dark:bg-zinc-800'}`;

  return (
    <section className="my-6">
      <div className="mb-2 flex items-center gap-2 px-4">
        <h2 className="text-xl font-semibold">Explorar por género</h2>
        <button className={pill(type === 'movie')} onClick={() => { setType('movie'); setGenre(null); }}>Películas</button>
        <button className={pill(type === 'tv')} onClick={() => { setType('tv'); setGenre(null); }}>Series</button>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {data?.genres.map((g) => (
          <button key={g.id} onClick={() => setGenre(g.id)} className={`${pill(g.id === active)} shrink-0`}>{g.name}</button>
        ))}
      </div>
      {active && <ApiRow title={name} path={`/discover/${type}`} params={{ genre: active }} type={type} />}
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <ApiRow title="Tendencias" path="/trending" />
      <AdSlot position="home-inline" className="my-4 px-4" />
      <ApiRow title="Películas populares" path="/movies/popular" type="movie" />
      <ApiRow title="Series populares" path="/tv/popular" type="tv" />
      <GenreExplorer />
    </main>
  );
}
