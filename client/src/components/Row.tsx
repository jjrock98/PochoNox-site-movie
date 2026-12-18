import { useRef } from 'react';
import { useApi } from '../lib/api';
import PosterCard from './PosterCard';
import SectionTitle from './SectionTitle';
import type { Item, MediaType } from '../types';

const arrow =
  'grid h-9 w-9 place-items-center rounded-full border border-zinc-300 text-lg transition hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:border-white/15';

export function Row({ title, items, type, loading }: { title: string; items?: Item[]; type?: MediaType; loading?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  if (!loading && !items?.length) return null;
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto my-10 max-w-7xl px-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <SectionTitle>{title}</SectionTitle>
        <div className="hidden gap-2 md:flex">
          <button onClick={() => scroll(-1)} aria-label="Anterior" className={arrow}>‹</button>
          <button onClick={() => scroll(1)} aria-label="Siguiente" className={arrow}>›</button>
        </div>
      </div>
      <div ref={ref} className="flex snap-x gap-4 overflow-x-auto pb-3">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-40 shrink-0 animate-pulse rounded-xl bg-zinc-200 dark:bg-navy-800 sm:w-44" />
            ))
          : items!.map((i) => (
              <div key={`${i.media_type ?? type}-${i.id}`} className="w-40 shrink-0 snap-start sm:w-44">
                <PosterCard item={i} type={type} variant="grid" />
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