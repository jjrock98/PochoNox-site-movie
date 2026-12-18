import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Player from './Player';
import AdSlot from './AdSlot';
import { useApi } from '../lib/api';
import { useWatchProgress } from '../hooks/useWatchProgress';
import type { Detail } from '../types';

interface Episode { episode_number: number; name: string }

const frame =
  'overflow-hidden rounded-2xl bg-black shadow-2xl shadow-brand-500/10 ring-1 ring-black/10 dark:ring-white/10';

export default function WatchSection({ d }: { d: Detail }) {
  const isTv = d.media_type === 'tv';
  const title = d.title ?? d.name ?? '';
  const meta = { title, poster_path: d.poster_path };
  const [sp] = useSearchParams();
  const { progress, ready, save } = useWatchProgress(d.id, d.media_type);

  const seasons = useMemo(
    () => (d.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0),
    [d.seasons],
  );
  const lastSeason = seasons.at(-1)?.season_number ?? 1;

  const [season, setSeason] = useState(Number(sp.get('s')) || 1);
  const [episode, setEpisode] = useState(Number(sp.get('e')) || 1);
  const [started, setStarted] = useState(false);
  const [cinema, setCinema] = useState(false);

  // Retoma donde quedó (si la URL no trae temporada/episodio)
  useEffect(() => {
    if (!ready || sp.get('s') || !progress?.last_season) return;
    setSeason(progress.last_season);
    setEpisode(progress.last_episode ?? 1);
  }, [ready, progress, sp]);

  // Entrando desde "Continuar viendo" arranca directo
  useEffect(() => { if (sp.get('s')) setStarted(true); }, [sp]);

  const eps = useApi<{ episodes: Episode[] }>(isTv ? `/tv/${d.id}/season/${season}` : null);
  const epCount = eps.data?.episodes.length ?? seasons.find((s) => s.season_number === season)?.episode_count ?? 0;
  const epName = eps.data?.episodes.find((e) => e.episode_number === episode)?.name;
  const hasNext = isTv && (episode < epCount || season < lastSeason);

  const play = (s: number, e: number) => {
    setSeason(s); setEpisode(e); setStarted(true);
    save(meta, s, e);
  };
  const start = () => { setStarted(true); save(meta, isTv ? season : undefined, isTv ? episode : undefined); };
  const next = () => (episode < epCount ? play(season, episode + 1) : play(season + 1, 1));
  const changeSeason = (s: number) => {
    setSeason(s); setEpisode(1);
    if (started) save(meta, s, 1);
  };

  useEffect(() => {
    if (!cinema) return;
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && setCinema(false);
    addEventListener('keydown', fn);
    return () => removeEventListener('keydown', fn);
  }, [cinema]);

  const side = isTv && !cinema;

  return (
    <>
      {cinema && <div className="fixed inset-0 z-40 bg-black/95" onClick={() => setCinema(false)} />}

      <section id="player" className={`relative mx-auto max-w-7xl scroll-mt-20 px-4 py-8 ${cinema ? 'z-50' : ''}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className={`flex min-w-0 items-center gap-3 text-2xl font-bold ${cinema ? 'text-white' : ''}`}>
            <span className="h-7 w-1.5 shrink-0 rounded-full bg-brand-500" />
            <span className="truncate">
              {isTv ? `T${season} · E${episode}${epName ? ` — ${epName}` : ''}` : 'Ver ahora'}
            </span>
          </h2>
          <button onClick={() => setCinema((c) => !c)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:border-brand-500 hover:text-brand-500 ${
              cinema ? 'border-white/25 text-white' : 'border-zinc-300 dark:border-white/15'
            }`}>
            {cinema ? '💡 Salir de Modo Cine' : '🎬 Modo Cine'}
          </button>
        </div>

        <div className={side ? 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]' : 'mx-auto max-w-5xl'}>
          <div>
            {started ? (
              <Player type={d.media_type} tmdbId={d.id} imdbId={d.imdb_id} season={season} episode={episode} title={title} trailerKey={d.trailerKey} />
            ) : (
              <button onClick={start} aria-label="Reproducir" className={`group relative block aspect-video w-full ${frame}`}>
                {d.backdrop_path && (
                  <img src={`https://image.tmdb.org/t/p/w780${d.backdrop_path}`} alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/20" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-500 pl-1 text-3xl text-white shadow-xl shadow-brand-500/40 transition group-hover:scale-110">
                    ▶
                  </span>
                </span>
              </button>
            )}

            {isTv && started && hasNext && (
              <div className="mt-4 flex justify-end">
                <button onClick={next}
                  className="rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600">
                  Siguiente episodio ⏭
                </button>
              </div>
            )}
          </div>

          {side && (
            <aside className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-white/10 dark:bg-navy-900/60">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-semibold">Episodios</h3>
                <select value={season} onChange={(e) => changeSeason(Number(e.target.value))}
                  className="rounded-full border border-zinc-300 bg-transparent px-3 py-1 text-sm outline-none hover:border-brand-500 dark:border-white/15">
                  {seasons.map((s) => (
                    <option key={s.season_number} value={s.season_number} className="text-black">
                      Temporada {s.season_number}
                    </option>
                  ))}
                </select>
              </div>
              <ul className="max-h-[26rem] space-y-1.5 overflow-y-auto pr-1">
                {eps.loading && Array.from({ length: 5 }).map((_, i) => (
                  <li key={i} className="h-11 animate-pulse rounded-lg bg-zinc-200 dark:bg-navy-800" />
                ))}
                {eps.data?.episodes.map((ep) => {
                  const on = ep.episode_number === episode && started;
                  return (
                    <li key={ep.episode_number}>
                      <button onClick={() => play(season, ep.episode_number)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                          on ? 'bg-brand-500 text-white' : 'hover:bg-zinc-200 dark:hover:bg-white/5'
                        }`}>
                        <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          on ? 'bg-white/20' : 'bg-zinc-200 dark:bg-navy-800'
                        }`}>{ep.episode_number}</span>
                        <span className="truncate">{ep.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}
        </div>

        {!cinema && <AdSlot position="below-player" className="mt-6" />}
      </section>
    </>
  );
}