import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { img, useApi } from '../lib/api';
import { Row } from '../components/Row';
import TrailerModal from '../components/TrailerModal';
import WatchSection from '../components/WatchSection';
import { useMyList } from '../hooks/useMyList';
import type { Detail as D } from '../types';

export default function Detail() {
  const { type, id } = useParams();
  const valid = (type === 'movie' || type === 'tv') && /^\d{1,9}$/.test(id ?? '');
  const { data: d, loading, error } = useApi<D>(valid ? `/detail/${type}/${id}` : null);
  const [trailer, setTrailer] = useState(false);
  const list = useMyList(Number(id), type === 'tv' ? 'tv' : 'movie');

  if (!valid || error) return <main className="p-6">No encontrado.</main>;
  if (loading || !d) return <main className="p-6">Cargando…</main>;

  const title = d.title ?? d.name ?? '';
  const year = (d.release_date ?? d.first_air_date ?? '').slice(0, 4);
  const meta = [
    year,
    d.runtime ? `${d.runtime} min` : null,
    d.number_of_seasons ? `${d.number_of_seasons} temp.` : null,
  ].filter(Boolean).join(' · ');
  const bg = img(d.backdrop_path, 'w1280');
  const poster = img(d.poster_path, 'w500');

  return (
    <main>
      <div className="relative">
        {bg && <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/70 to-transparent dark:from-zinc-950 dark:via-zinc-950/70" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 p-4 pt-10 md:flex-row">
          {poster && <img src={poster} alt={title} className="aspect-[2/3] w-48 self-center rounded-lg shadow-xl md:self-start" />}
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            {d.tagline && <p className="italic text-zinc-500">{d.tagline}</p>}
            <p className="mt-2 text-sm">
              <span className="text-yellow-500">★ {d.vote_average.toFixed(1)}</span> · {meta}
            </p>
            <div className="my-2 flex flex-wrap gap-2">
              {d.genres.map((g) => (
                <span key={g.id} className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs dark:bg-zinc-800">{g.name}</span>
              ))}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed">{d.overview}</p>
            <div className="mt-4 flex gap-2">
              {d.trailerKey && (
                <button onClick={() => setTrailer(true)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white">
                  ▶ Tráiler
                </button>
              )}
              <a href="#player" className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
                ▶ Ver
              </a>
              <button
                onClick={() => list.toggle({ title, poster_path: d.poster_path })}
                className="rounded-lg border border-zinc-400 px-4 py-2 text-sm dark:border-zinc-600">
                {list.inList ? '✓ En mi lista' : '+ Mi lista'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <WatchSection key={`${d.media_type}-${d.id}`} d={d} />

      {d.cast.length > 0 && (
        <section className="my-6">
          <h2 className="mb-2 px-4 text-xl font-semibold">Reparto</h2>
          <div className="flex gap-3 overflow-x-auto px-4 pb-2">
            {d.cast.map((c) => (
              <div key={c.id} className="w-24 shrink-0 text-center">
                <div className="aspect-[2/3] overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                  {c.profile_path && <img src={img(c.profile_path, 'w185')!} alt={c.name} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <p className="mt-1 truncate text-xs font-medium">{c.name}</p>
                <p className="truncate text-xs text-zinc-500">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {d.collection && d.collection.parts.length > 1 && (
        <Row title={`Saga: ${d.collection.name}`} items={d.collection.parts} type="movie" />
      )}
      <Row title="Recomendaciones" items={d.recommendations} type={d.media_type} />

      {trailer && d.trailerKey && <TrailerModal ytKey={d.trailerKey} onClose={() => setTrailer(false)} />}
    </main>
  );
}
