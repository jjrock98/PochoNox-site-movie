import { createContext, useContext, useState, ReactNode } from 'react';

export const LANGS = [
  { code: 'es-MX', label: 'ES (MX)' },
  { code: 'es-ES', label: 'ES (ES)' },
  { code: 'en-US', label: 'EN' },
];

const Ctx = createContext<{ lang: string; setLang: (l: string) => void }>(null!);
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState(() => {
    const saved = localStorage.getItem('lang');
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
    return navigator.language.startsWith('en') ? 'en-US' : 'es-MX';
  });
  const setLang = (l: string) => { localStorage.setItem('lang', l); set(l); };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
