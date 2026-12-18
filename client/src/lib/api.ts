import { useEffect, useState } from 'react';
import { useLang } from '../hooks/useLang';

type Params = Record<string, string | number | undefined>;
const API = import.meta.env.VITE_API_URL as string;

export const img = (p: string | null | undefined, size = 'w342') =>
  p ? `https://image.tmdb.org/t/p/${size}${p}` : null;

export async function api<T>(path: string, lang: string, params: Params = {}): Promise<T> {
  const url = new URL(API + path, location.origin);
  url.searchParams.set('lang', lang);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export function useApi<T>(path: string | null, params: Params = {}) {
  const { lang } = useLang();
  const key = JSON.stringify([path, params, lang]);
  const [s, setS] = useState<{ data?: T; loading: boolean; error?: string }>({ loading: !!path });

  useEffect(() => {
    if (!path) { setS({ loading: false }); return; }
    let off = false;
    setS((p) => ({ ...p, loading: true, error: undefined }));
    api<T>(path, lang, params)
      .then((data) => !off && setS({ data, loading: false }))
      .catch((e) => !off && setS({ loading: false, error: e.message }));
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return s;
}
