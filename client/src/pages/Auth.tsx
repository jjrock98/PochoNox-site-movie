import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function AuthPage() {
  const { user, isGuest, signIn, signUp, continueAsGuest, upgradeGuest } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>(isGuest ? 'up' : 'in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, ok?: string) => {
    setBusy(true); setMsg('');
    try { await fn(); ok ? setMsg(ok) : nav('/'); }
    catch (e: any) { setMsg(e.message); }
    finally { setBusy(false); }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isGuest) return run(() => upgradeGuest(email, password), 'Revisá tu correo para confirmar la cuenta.');
    if (mode === 'in') return run(() => signIn(email, password));
    return run(() => signUp(email, password), 'Cuenta creada. Revisá tu correo si se requiere confirmación.');
  };

  const input = 'w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700';

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-bold">
        {isGuest ? 'Crear cuenta (conserva tus datos)' : mode === 'in' ? 'Iniciar sesión' : 'Registrarse'}
      </h1>
      <form onSubmit={submit} className="space-y-3">
        <input className={input} type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Contraseña" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={busy} className="w-full rounded-lg bg-brand-500 py-2 font-medium text-white disabled:opacity-50">
          {isGuest || mode === 'up' ? 'Registrarse' : 'Entrar'}
        </button>
      </form>
      {msg && <p className="mt-3 text-sm text-amber-600">{msg}</p>}
      {!isGuest && (
        <div className="mt-4 space-y-2 text-sm">
          <button className="underline" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
            {mode === 'in' ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Entrá'}
          </button>
          {!user && (
            <button onClick={() => run(continueAsGuest)} className="block w-full rounded-lg border border-zinc-400 py-2 dark:border-zinc-600">
              Continuar como invitado
            </button>
          )}
        </div>
      )}
    </main>
  );
}