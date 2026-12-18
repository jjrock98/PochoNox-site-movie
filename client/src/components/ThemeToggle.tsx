import { useTheme } from '../hooks/useTheme';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button onClick={toggle} aria-label="Cambiar tema"
      className="rounded-full p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
