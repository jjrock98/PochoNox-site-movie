import { useApi } from '../lib/api';
import PosterCard from './PosterCard';
import type { Item, MediaType } from '../types';

export function Row({ title, items, type, loading }: { title: string; items?: Item[]; type?: MediaType; loading?: boolean }) {
  if (!loading && !items?.length) return null;
  return (
    <section className="my-6">
      <h2 className="mb-2 px-4 text-xl font-semibold">{title}</h2>
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-36 shrink-0 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            ))
          : items!.map((i) => (
              <div key={`${i.media_type ?? type}-${i.id}`} className="w-36 shrink-0 snap-start">
                <PosterCard item={i} type={type} />
              </div>
            ))}
      </div>
    </section>
  );
}

export function ApiRow({ title, path, params, type }: {
  title: string; path: string; params?: Record<string, string | number | undefined>; type?: MediaType;
}) {
  const { data, loading } = useApi<{ results: Item[] }>(path, params);
  return <Row title={title} items={data?.results} type={type} loading={loading} />;
}
