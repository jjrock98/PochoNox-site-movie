import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Player from './Player';
import AdSlot from './AdSlot';
import { playerId, playerUrl } from '../lib/player';
import { useApi } from '../lib/api';
import { useWatchProgress } from '../hooks/useWatchProgress';
import type { Detail } from '../types';

interface Episode { episode_number: number; name: string }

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

  const hasNext = isTv && (episode < epCount || season < lastSeason);

  const play = (s: number, e: number) => {
    setSeason(s); setEpisode(e); setStarted(true);
    save(meta, s, e);
  };
  const start = () => { setStarted(true); save(meta, isTv ? season : undefined, isTv ? episode : undefined); };
  const next = () => (episode < epCount ? play(season, episode + 1) : play(season + 1, 1));

  useEffect(() => {
    if (!cinema) return;
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && setCinema(false);
    addEventListener('keydown', fn);
    return () => removeEventListener('keydown', fn);
  }, [cinema]);

  const src = playerUrl(d.media_type, playerId(d.id, d.imdb_id), season, episode);
  const btn = 'rounded-lg bg-zinc-200 px-3 py-1.5 text-sm dark:bg-zinc-800';

  return (
    <>
      {cinema && <div className="fixed inset-0 z-40 bg-black/95" onClick={() => setCinema(false)} />}

      <section id="player" className={`relative mx-auto max-w-5xl scroll-mt-16 p-4 ${cinema ? 'z-50' : ''}`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-xl font-semibold ${cinema ? 'text-white' : ''}`}>
            {isTv ? `${title} · T${season} E${episode}` : title}
          </h2>
          <button onClick={() => setCinema((c) => !c)} className={btn}>
            {cinema ? '💡 Salir de Modo Cine' : '🎬 Modo Cine'}
          </button>
        </div>

        {started ? (
          <Player src={src} title={title} />
        ) : (
          <button onClick={start} aria-label="Reproducir"
            className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg bg-black"
            style={d.backdrop_path ? { backgroundImage: `url(https://image.tmdb.org/t/p/w780${d.backdrop_path})`, backgroundSize: 'cover' } : undefined}>
            <span className="rounded-full bg-red-600 px-6 py-3 text-2xl text-white shadow-lg">▶</span>
          </button>
        )}

        {isTv && started && hasNext && (
          <div className="mt-3 flex justify-end">
            <button onClick={next} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white">
              Siguiente episodio ⏭
            </button>
          </div>
        )}

        {!cinema && <AdSlot position="below-player" className="mt-4" />}

        {isTv && !cinema && (
          <div className="mt-4">
            <select value={season} onChange={(e) => {
              const s = Number(e.target.value);
              setSeason(s); setEpisode(1);
              if (started) save(meta, s, 1);
            }}
              className="mb-3 rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700">
              {seasons.map((s) => (
                <option key={s.season_number} value={s.season_number} className="text-black">
                  Temporada {s.season_number}
                </option>
              ))}
            </select>

            <ul className="grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
              {eps.data?.episodes.map((ep) => (
                <li key={ep.episode_number}>
                  <button onClick={() => play(season, ep.episode_number)}
                    className={`w-full truncate rounded px-3 py-2 text-left text-sm ${
                      ep.episode_number === episode && started
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800'
                    }`}>
                    {ep.episode_number}. {ep.name}
                  </button>
                </li>
              ))}
              {eps.loading && <li className="text-sm text-zinc-500">Cargando episodios…</li>}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
