import { useEffect, useMemo, useRef, useState } from 'react';
import { SERVER_STORAGE_KEY, getServers } from '../config/players';
import type { MediaType } from '../types';

const TIMEOUT_MS = 7000;
const frame =
  'relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl shadow-brand-500/10 ring-1 ring-black/10 dark:ring-white/10';
const btn =
  'rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20';

const read = () => { try { return localStorage.getItem(SERVER_STORAGE_KEY); } catch { return null; } };
const write = (v: string) => { try { localStorage.setItem(SERVER_STORAGE_KEY, v); } catch { /* ignore */ } };

interface Props {
  type: MediaType;
  tmdbId: number;
  imdbId?: string | null;
  season?: number;
  episode?: number;
  title: string;
  trailerKey?: string | null;
}

// Sin atributo `sandbox`; si ningún servidor carga, estado limpio con reintento.
export default function Player({ type, tmdbId, imdbId, season = 1, episode = 1, title, trailerKey }: Props) {
  const servers = useMemo(() => getServers(), []);
  const contentKey = `${type}-${tmdbId}-${season}-${episode}`;
  const [idx, setIdx] = useState(() => Math.max(0, servers.findIndex((s) => s.id === read())));
  const [status, setStatus] = useState<'loading' | 'ok' | 'failed'>('loading');
  const [fails, setFails] = useState<{ key: string; ids: string[] }>({ key: '', ids: [] });
  const [notice, setNotice] = useState('');
  const [attempt, setAttempt] = useState(0);
  const timer = useRef<number>();

  const failed = fails.key === contentKey ? fails.ids : [];
  const server = servers[idx];
  const src = server
    ? type === 'movie' ? server.movieUrl(tmdbId, imdbId) : server.tvUrl(tmdbId, season, episode, imdbId)
    : '';

  const nextIdx = (from: number, skip: string[]) => {
    for (let i = 1; i < servers.length; i++) {
      const j = (from + i) % servers.length;
      if (!skip.includes(servers[j].id)) return j;
    }
    return -1;
  };

  // Timeout: si el iframe no dispara onLoad, pasa al siguiente servidor
  useEffect(() => {
    if (!server) return;
    setStatus('loading');
    timer.current = window.setTimeout(() => {
      if (servers.length === 1) { setNotice('Está tardando más de lo normal…'); return; }
      const ids = failed.includes(server.id) ? failed : [...failed, server.id];
      setFails({ key: contentKey, ids });
      const n = nextIdx(idx, ids);
      if (n === -1) { setStatus('failed'); setNotice(''); }
      else { setNotice(`${server.name} no respondió. Probando ${servers[n].name}…`); setIdx(n); }
    }, TIMEOUT_MS);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, attempt]);

  const onLoad = () => {
    window.clearTimeout(timer.current);
    setStatus('ok'); setNotice('');
    if (server) write(server.id);
  };
  const select = (i: number) => {
    if (i === idx) return;
    setIdx(i); setFails({ key: contentKey, ids: [] }); setNotice(''); setStatus('loading');
    write(servers[i].id);
  };
  const retry = () => {
    setFails({ key: contentKey, ids: [] }); setNotice(''); setIdx(0); setStatus('loading');
    setAttempt((a) => a + 1);
  };

  const showPanel = !server || status === 'failed';
  const yt = trailerKey && /^[\w-]{5,20}$/.test(trailerKey) ? `https://www.youtube.com/watch?v=${trailerKey}` : null;

  return (
    <div>
      <div className={frame}>
        {!showPanel && (
          <iframe
            key={`${src}-${attempt}`}
            src={src}
            title={title}
            className="h-full w-full border-0"
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="origin"
            onLoad={onLoad}
          />
        )}

        {!showPanel && status === 'loading' && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60 text-center text-sm text-white">
            <div>
              <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Cargando {server.name}…
            </div>
          </div>
        )}

        {!showPanel && notice && (
          <div className="absolute inset-x-0 top-0 bg-yellow-400/95 px-3 py-1.5 text-center text-xs font-medium text-black">
            {notice}
          </div>
        )}

        {showPanel && (
          <div className="absolute inset-0 grid place-items-center bg-navy-900 p-6 text-center text-white">
            <div>
              <p className="text-lg font-semibold">
                {server ? 'No pudimos cargar el video en ningún servidor' : 'No hay servidores configurados'}
              </p>
              <p className="mt-1 text-sm text-zinc-300">
                {server ? 'Probá de nuevo en un momento o mirá otra opción.' : 'Definí VITE_PLAYER_SERVERS o VITE_PLAYER_BASE_URL.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {server && <button onClick={retry} className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold hover:bg-brand-600">↻ Reintentar</button>}
                {yt && <a href={yt} target="_blank" rel="noopener noreferrer" className={btn}>🎞 Ver tráiler</a>}
                <a href={`https://www.themoviedb.org/${type}/${tmdbId}`} target="_blank" rel="noopener noreferrer" className={btn}>Ver en TMDB</a>
              </div>
            </div>
          </div>
        )}
      </div>

      {servers.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Servidor</span>
          {servers.map((s, i) => (
            <button key={s.id} onClick={() => select(i)} aria-pressed={i === idx && !showPanel}
              className={`rounded-full border px-3.5 py-1 text-sm transition ${
                i === idx && !showPanel
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-zinc-300 hover:border-brand-500 hover:text-brand-500 dark:border-white/15'
              }`}>
              {s.name}
            </button>
          ))}
          {servers.length > 1 && (
            <button onClick={() => select((idx + 1) % servers.length)}
              className="ml-auto rounded-full border border-zinc-300 px-4 py-1 text-sm transition hover:border-brand-500 hover:text-brand-500 dark:border-white/15">
              Siguiente servidor ⏭
            </button>
          )}
        </div>
      )}
    </div>
  );
}