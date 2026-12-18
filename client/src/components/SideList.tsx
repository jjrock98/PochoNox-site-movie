import { Link } from 'react-router-dom';
import { img, useApi } from '../lib/api';
import type { Item, MediaType } from '../types';

export default function SideList({ title, path, type }: { title: string; path: string; type: MediaType }) {
  const { data, loading } = useApi<{ results: Item[] }>(path);
  return (
    <section className="mb-8">
      <h3 className="rounded bg-zinc-100 py-3 text-center text-xs font-semibold uppercase tracking-wider dark:bg-navy-800">
        {title}
      </h3>
      <ul className="mt-4 space-y-4">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="h-24 animate-pulse rounded bg-zinc-200 dark:bg-navy-800" />
          ))}
        {data?.results.slice(0, 10).map((i) => {
          const name = i.title ?? i.name ?? '';
          const year = (i.release_date ?? i.first_air_date ?? '').slice(0, 4);
          const src = img(i.poster_path, 'w185');
          return (
            <li key={i.id}>
              <Link to={`/${type}/${i.id}`} className="group flex gap-3">
                <div className="aspect-[2/3] w-16 shrink-0 overflow-hidden rounded bg-zinc-200 dark:bg-navy-800">
                  {src && <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 font-medium group-hover:text-brand-500">{name}</p>
                  <p className="mt-1">
                    <span className="text-lg font-semibold text-yellow-500">{i.vote_average.toFixed(1)}</span>
                    <span className="text-xs text-yellow-600">/10</span>
                    {year && <span className="ml-3 text-xs text-zinc-500">{year}</span>}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
