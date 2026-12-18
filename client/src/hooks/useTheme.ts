import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';
const systemTheme = (): Theme => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const initial = (): Theme => (localStorage.getItem('theme') as Theme | null) ?? systemTheme();

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initial);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Sigue al sistema mientras el usuario no haya elegido manualmente
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const fn = () => !localStorage.getItem('theme') && setTheme(systemTheme());
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const n: Theme = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', n);
      return n;
    });
  }, []);

  return { theme, toggle };
}
