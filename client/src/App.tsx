import { Link, Route, Routes } from 'react-router-dom';
import ThemeToggle from './components/ThemeToggle';
import LangSelect from './components/LangSelect';
import AuthPage from './pages/Auth';
import Home from './pages/Home';
import Search from './pages/Search';
import Detail from './pages/Detail';
import MyList from './pages/MyList';
import { useAuth } from './hooks/useAuth';

function Header() {
  const { user, isGuest, signOut } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <Link to="/" className="text-lg font-bold text-red-600">pochoNox</Link>
      <nav className="flex items-center gap-3 text-sm">
        <Link to="/search">Buscar</Link>
        <Link to="/list">Mi lista</Link>
        {user && !isGuest ? (
          <button onClick={signOut}>Salir</button>
        ) : (
          <Link to="/auth">{isGuest ? 'Crear cuenta' : 'Entrar'}</Link>
        )}
        <LangSelect />
        <ThemeToggle />
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <div id="app-shell" className="min-h-screen">
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/list" element={<MyList />} />
        <Route path="/:type/:id" element={<Detail />} />
        <Route path="*" element={<main className="p-4">No encontrado</main>} />
      </Routes>
    </div>
  );
}
