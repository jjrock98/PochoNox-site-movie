import { Link, Route, Routes } from 'react-router-dom';
import ThemeToggle from './components/ThemeToggle';
import LangSelect from './components/LangSelect';
import SearchBar from './components/SearchBar';
import Footer from './components/Footer';
import AuthPage from './pages/Auth';
import Home from './pages/Home';
import Search from './pages/Search';
import Detail from './pages/Detail';
import MyList from './pages/MyList';
import Browse from './pages/Browse';
import { useAuth } from './hooks/useAuth';

const navLink = 'transition hover:text-brand-500';

function Header() {
  const { user, isGuest, signOut } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-navy-950/80">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
        <Link to="/" className="text-2xl font-extrabold text-brand-500">pochoNox</Link>

        <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
          <Link to="/" className={navLink}>Inicio</Link>
          <Link to="/browse/movie" className={navLink}>Películas</Link>
          <Link to="/browse/tv" className={navLink}>Series</Link>
        </nav>

        <div className="order-last w-full md:order-none md:ml-auto md:w-72">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-3 text-sm md:ml-0">
          <Link to="/list" className={navLink}>Mi lista</Link>
          {user && !isGuest ? (
            <button onClick={signOut} className={navLink}>Salir</button>
          ) : (
            <Link to="/auth" className={navLink}>{isGuest ? 'Crear cuenta' : 'Entrar'}</Link>
          )}
          <LangSelect />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div id="app-shell" className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/list" element={<MyList />} />
          <Route path="/browse/:type" element={<Browse />} />
          <Route path="/:type/:id" element={<Detail />} />
          <Route path="*" element={<main className="p-4">No encontrado</main>} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}