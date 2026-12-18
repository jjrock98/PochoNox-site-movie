import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { img, useApi } from '../lib/api';
import type { Item } from '../types';

export default function Hero() {
  const { data } = useApi<{ results: Item[] }>('/trending');
  const slides = (data?.results ?? [])
    .filter((i) => (i.media_type === 'movie' || i.media_type === 'tv') && i.backdrop_path)
    .slice(0, 5);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 8000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (!slides.length) return <div className="h-[420px] animate-pulse bg-zinc-200 dark:bg-navy-900 sm:h-[520px]" />;

  const cur = Math.min(idx, slides.length - 1);
  const s = slides[cur];
  const isTv = s.media_type === 'tv';
  const year = (s.release_date ?? s.first_air_date ?? '').slice(0, 4);

  return (
    <section className="relative h-[420px] overflow-hidden sm:h-[520px]">
      {slides.map((sl, i) => (
        <img key={`${sl.media_type}-${sl.id}`} src={img(sl.backdrop_path, 'w1280')!} alt=""
          loading={i === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === cur ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent dark:from-navy-950" />

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center gap-3 px-4 text-white sm:px-8">
        <span className="w-fit rounded-full bg-yellow-400 px-2.5 py-0.5 text-[10px] font-bold uppercase text-black">
          {isTv ? 'Serie' : 'Película'}
        </span>
        <h1 className="max-w-2xl text-3xl font-extrabold drop-shadow sm:text-5xl">{s.title ?? s.name}</h1>
        <p className="flex items-center gap-3 text-sm">
          <span className="text-xl font-semibold text-yellow-400">
            {s.vote_average.toFixed(1)}<span className="text-sm text-yellow-600">/10</span>
          </span>
          {year && <span>{year}</span>}
        </p>
        {s.overview && <p className="line-clamp-3 max-w-2xl text-base text-zinc-100 sm:text-lg">{s.overview}</p>}
        <Link to={`/${s.media_type}/${s.id}`}
          className="mt-2 inline-flex w-fit items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 font-medium hover:bg-brand-600">
          ▶ {isTv ? 'Ver Serie' : 'Ver Película'}
        </Link>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-6 right-4 flex gap-2 sm:right-8">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)} aria-label={`Slide ${i + 1}`}
              className={`h-2.5 rounded-full transition-all ${i === cur ? 'w-6 bg-white' : 'w-2.5 bg-white/50'}`} />
          ))}
        </div>
      )}
    </section>
  );
}