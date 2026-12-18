import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { img, useApi } from '../lib/api';
import { Row } from '../components/Row';
import SectionTitle from '../components/SectionTitle';
import TrailerModal from '../components/TrailerModal';
import WatchSection from '../components/WatchSection';
import { useMyList } from '../hooks/useMyList';
import type { Detail as D } from '../types';

function Rating({ value }: { value: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-14 w-14 shrink-0" title="Calificación TMDB">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle cx="22" cy="22" r={r} fill="rgba(0,0,0,.45)" stroke="rgba(255,255,255,.15)" strokeWidth="4" />
        <circle cx="22" cy="22" r={r} fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 10)} />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold">{value.toFixed(1)}</span>
    </div>
  );
}

const fmtRuntime = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`);
const chip = 'rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur';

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
  const bg = img(d.backdrop_path, 'w1280');
  const poster = img(d.poster_path, 'w500');
  const seasons = d.number_of_seasons
    ? `${d.number_of_seasons} ${d.number_of_seasons === 1 ? 'temporada' : 'temporadas'}`
    : null;

  return (
    <main>
      {/* HERO */}
      <section className="relative overflow-hidden text-white">
        {bg && <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/30" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent dark:from-navy-950" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 pb-14 pt-10 md:flex-row md:items-end md:pb-16 md:pt-16">
          {poster && (
            <img src={poster} alt={title}
              className="aspect-[2/3] w-48 shrink-0 rounded-2xl shadow-2xl ring-1 ring-white/20 sm:w-56 md:w-64" />
          )}

          <div className="text-center md:text-left">
            <h1 className="text-3xl font-extrabold drop-shadow sm:text-5xl">{title}</h1>
            {d.tagline && <p className="mt-2 italic text-zinc-300">{d.tagline}</p>}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              {d.vote_average > 0 && <Rating value={d.vote_average} />}
              {year && <span className={chip}>{year}</span>}
              {d.runtime ? <span className={chip}>{fmtRuntime(d.runtime)}</span> : null}
              {seasons && <span className={chip}>{seasons}</span>}
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
              {d.genres.map((g) => (
                <Link key={g.id} to={`/browse/${d.media_type}?genre=${g.id}`}
                  className="rounded-full border border-white/20 px-3 py-1 text-xs transition hover:border-brand-500 hover:bg-brand-500">
                  {g.name}
                </Link>
              ))}
            </div>

            {d.overview && <p className="mt-5 max-w-3xl leading-relaxed text-zinc-200">{d.overview}</p>}

            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <a href="#player"
                className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-7 py-3 font-semibold shadow-lg shadow-brand-500/40 transition hover:bg-brand-600">
                ▶ Ver ahora
              </a>
              {d.trailerKey && (
                <button onClick={() => setTrailer(true)}
                  className="rounded-full border border-white/30 bg-white/10 px-6 py-3 font-medium backdrop-blur transition hover:bg-white/20">
                  🎞 Tráiler
                </button>
              )}
              <button onClick={() => list.toggle({ title, poster_path: d.poster_path })}
                className={`rounded-full border px-6 py-3 font-medium backdrop-blur transition ${
                  list.inList ? 'border-brand-500 bg-brand-500/20 text-white' : 'border-white/30 bg-white/10 hover:bg-white/20'
                }`}>
                {list.inList ? '✓ En mi lista' : '+ Mi lista'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <WatchSection key={`${d.media_type}-${d.id}`} d={d} />

      {d.cast.length > 0 && (
        <section className="mx-auto my-10 max-w-7xl px-4">
          <SectionTitle className="mb-4">Reparto</SectionTitle>
          <div className="flex gap-4 overflow-x-auto pb-3">
            {d.cast.map((c) => (
              <div key={c.id} className="w-28 shrink-0">
                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-zinc-200 shadow-md ring-1 ring-black/5 dark:bg-navy-800 dark:ring-white/10">
                  {c.profile_path && (
                    <img src={img(c.profile_path, 'w185')!} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
                  )}
                </div>
                <p className="mt-2 truncate text-sm font-medium">{c.name}</p>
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