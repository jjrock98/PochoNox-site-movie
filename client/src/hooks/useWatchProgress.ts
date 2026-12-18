import { useEffect, useState } from 'react';
import { ensureUid, supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import type { MediaType } from '../types';

export interface Progress { last_season: number | null; last_episode: number | null }

export function useWatchProgress(tmdbId: number, type: MediaType) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) { setProgress(null); setReady(true); return; }
    let off = false;
    supabase.from('watch_progress').select('last_season,last_episode')
      .eq('tmdb_id', tmdbId).eq('media_type', type).maybeSingle()
      .then(({ data }) => { if (!off) { setProgress(data); setReady(true); } });
    return () => { off = true; };
  }, [user?.id, tmdbId, type]);

  const save = async (
    meta: { title: string; poster_path: string | null },
    season?: number,
    episode?: number,
  ) => {
    try {
      const uid = await ensureUid();
      await supabase.from('watch_progress').upsert(
        { user_id: uid, tmdb_id: tmdbId, media_type: type, ...meta, last_season: season ?? null, last_episode: episode ?? null },
        { onConflict: 'user_id,tmdb_id,media_type' },
      );
    } catch { /* el progreso es best-effort */ }
  };

  return { progress, ready, save };
}
