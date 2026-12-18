import { FormEvent, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';

export default function SearchBar() {
  const nav = useNavigate();
  const { pathname, search } = useLocation();
  const onSearch = pathname === '/search';
  const urlQ = onSearch ? new URLSearchParams(search).get('q') ?? '' : '';
  const [text, setText] = useState(urlQ);
  const debounced = useDebounce(text, 400);

  // Sincroniza con la URL (p. ej. al salir de /search), sin pisar espacios mientras se escribe
  useEffect(() => {
    setText((t) => (t.trim() === urlQ ? t : urlQ));
  }, [urlQ]);

  const go = (q: string) => {
    const p = new URLSearchParams(onSearch ? search : '');
    q ? p.set('q', q) : p.delete('q');
    nav(`/search?${p.toString()}`, { replace: onSearch });
  };

  // Búsqueda en vivo con debounce
  useEffect(() => {
    const q = debounced.trim();
    if (q === urlQ) return;
    if (q.length >= 2 || (q.length === 0 && onSearch)) go(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (q) go(q);
  };

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <input
        type="search"
        value={text}
        maxLength={100}
        onChange={(e) => setText(e.target.value)}
        placeholder="Buscar películas y series..."
        aria-label="Buscar películas y series"
        className="w-full rounded-full border border-brand-500/60 bg-transparent py-2 pl-5 pr-11 text-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 [&::-webkit-search-cancel-button]:hidden"
      />
      <button type="submit" aria-label="Buscar"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-500 transition hover:scale-110">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </form>
  );
}