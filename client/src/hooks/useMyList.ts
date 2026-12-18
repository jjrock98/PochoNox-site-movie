import { useEffect, useState } from 'react';
import { ensureUid, supabase } from '../lib/supabase';
import { useAuth } from './useAuth';
import type { MediaType } from '../types';

export function useMyList(tmdbId: number, type: MediaType) {
  const { user } = useAuth();
  const [inList, setIn] = useState(false);

  useEffect(() => {
    if (!user) { setIn(false); return; }
    let off = false;
    supabase.from('my_list').select('id').eq('tmdb_id', tmdbId).eq('media_type', type).maybeSingle()
      .then(({ data }) => !off && setIn(!!data));
    return () => { off = true; };
  }, [user?.id, tmdbId, type]);

  const toggle = async (meta: { title: string; poster_path: string | null }) => {
    const uid = await ensureUid();
    if (inList) {
      await supabase.from('my_list').delete().match({ user_id: uid, tmdb_id: tmdbId, media_type: type });
      setIn(false);
    } else {
      await supabase.from('my_list').upsert(
        { user_id: uid, tmdb_id: tmdbId, media_type: type, ...meta },
        { onConflict: 'user_id,tmdb_id,media_type' },
      );
      setIn(true);
    }
  };

  return { inList, toggle };
}
