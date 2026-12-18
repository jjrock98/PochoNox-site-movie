import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureUid, supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { img } from '../lib/api';
import PosterCard from '../components/PosterCard';
import type { Item, MediaType } from '../types';

interface Row {
  tmdb_id: number; media_type: MediaType; title: string; poster_path: string | null;
  last_season?: number | null; last_episode?: number | null;
}

const toItem = (r: Row): Item => ({
  id: r.tmdb_id, media_type: r.media_type, title: r.title, poster_path: r.poster_path, vote_average: 0,
});

export default function MyList() {
  const { user, loading } = useAuth();
  const [list, setList] = useState<Row[]>([]);
  const [hist, setHist] = useState<Row[]>([]);

  // Sin sesión → abre sesión anónima (igual que al reproducir)
  useEffect(() => {
    if (loading || user) return;
    ensureUid().catch(() => { /* si falla, se muestra el aviso de login */ });
  }, [loading, user]);

  useEffect(() => {
    if (!user) return;
    supabase.from('my_list').select('tmdb_id,media_type,title,poster_path').order('created_at', { ascending: false })
      .then(({ data }) => setList((data as Row[]) ?? []));
    supabase.from('watch_progress').select('tmdb_id,media_type,title,poster_path,last_season,last_episode')
      .order('updated_at', { ascending: false }).limit(20)
      .then(({ data }) => setHist((data as Row[]) ?? []));
  }, [user?.id]);

  if (loading) return <main className="p-6">Cargando…</main>;
  if (!user) return (
    <main className="p-6">
      Iniciá sesión o <Link to="/auth" className="underline">continuá como invitado</Link> para guardar tu lista.
    </main>
  );

  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4">
      <section>
        <h2 className="mb-2 text-xl font-semibold">Continuar viendo</h2>
        {!hist.length && <p className="text-sm text-zinc-500">Aún no hay historial.</p>}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {hist.map((r) => {
            const href = r.media_type === 'tv' && r.last_season
              ? `/tv/${r.tmdb_id}?s=${r.last_season}&e=${r.last_episode ?? 1}`
              : `/${r.media_type}/${r.tmdb_id}?s=1`;
            return (
              <Link key={`${r.media_type}-${r.tmdb_id}`} to={href} className="w-36 shrink-0">
                <div className="aspect-[2/3] overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                  {r.poster_path && <img src={img(r.poster_path)!} alt={r.title} className="h-full w-full object-cover" />}
                </div>
                <p className="mt-1 truncate text-sm font-medium">{r.title}</p>
                {r.media_type === 'tv' && r.last_season && (
                  <p className="text-xs text-zinc-500">T{r.last_season} · E{r.last_episode}</p>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xl font-semibold">Mi lista</h2>
        {!list.length && <p className="text-sm text-zinc-500">Tu lista está vacía.</p>}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {list.map((r) => <PosterCard key={`${r.media_type}-${r.tmdb_id}`} item={toItem(r)} />)}
        </div>
      </section>
    </main>
  );
}
