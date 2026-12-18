import { Link } from 'react-router-dom';
import { img } from '../lib/api';
import type { Item, MediaType } from '../types';

export default function PosterCard({ item, type }: { item: Item; type?: MediaType }) {
  const t = item.media_type ?? type ?? 'movie';
  const title = item.title ?? item.name ?? '';
  const year = (item.release_date ?? item.first_air_date ?? '').slice(0, 4);
  const src = img(item.poster_path);

  return (
    <Link to={`/${t}/${item.id}`} className="group block w-full">
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
        {src && <img src={src} alt={title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />}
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
