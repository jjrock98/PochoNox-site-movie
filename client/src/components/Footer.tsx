import { Link } from 'react-router-dom';

const col = 'text-sm text-zinc-500 transition hover:text-brand-500 dark:text-zinc-400';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-navy-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-extrabold text-brand-500">pochoNox</p>
          <p className="mt-2 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
            Explorá películas y series, guardá tu lista y retomá justo donde lo dejaste.
          </p>
        </div>
        <nav className="flex flex-col gap-2">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider">Explorar</h4>
          <Link to="/" className={col}>Inicio</Link>
          <Link to="/browse/movie" className={col}>Películas</Link>
          <Link to="/browse/tv" className={col}>Series</Link>
          <Link to="/search" className={col}>Buscar</Link>
        </nav>
        <nav className="flex flex-col gap-2">
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider">Tu cuenta</h4>
          <Link to="/list" className={col}>Mi lista</Link>
          <Link to="/auth" className={col}>Iniciar sesión</Link>
        </nav>
      </div>
      <div className="border-t border-zinc-200 px-4 py-4 text-center text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
        © {new Date().getFullYear()} pochoNox · Este producto utiliza la API de TMDB, pero no está avalado ni certificado por TMDB.
      </div>
    </footer>
  );
}