import { Link } from 'react-router-dom';
import { img } from '../lib/api';
import type { Item, MediaType } from '../types';

export default function PosterCard({ item, type, variant = 'default' }: {
  item: Item; type?: MediaType; variant?: 'default' | 'grid';
}) {
  const t = item.media_type ?? type ?? 'movie';
  const title = item.title ?? item.name ?? '';
  const year = (item.release_date ?? item.first_air_date ?? '').slice(0, 4);
  const grid = variant === 'grid';
  const src = img(item.poster_path, grid ? 'w500' : 'w342');
  const pic = src && (
    <img src={src} alt={title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
  );

  if (grid) {
    return (
      <Link to={`/${t}/${item.id}`} className="group block w-full">
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-zinc-200 shadow-md ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl dark:bg-navy-800 dark:ring-white/10">
          {pic}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
          {item.vote_average > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-yellow-400 backdrop-blur">
              ★ {item.vote_average.toFixed(1)}
            </span>
          )}
          {year && (
            <span className="absolute bottom-2 right-2 rounded-full bg-yellow-400 px-2.5 py-0.5 text-xs font-bold text-black">
              {year}
            </span>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-center text-sm font-medium transition group-hover:text-brand-500">{title}</p>
      </Link>
    );
  }

  return (
    <Link to={`/${t}/${item.id}`} className="group block w-full">
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-200 dark:bg-navy-800">
        {pic}
        {item.vote_average > 0 && (
          <span className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-xs text-yellow-400">
            ★ {item.vote_average.toFixed(1)}
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-sm font-medium">{title}</p>
      <p className="text-xs text-zinc-500">{year}</p>
    </Link>
  );
}