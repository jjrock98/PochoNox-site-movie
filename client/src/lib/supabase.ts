import { createClient } from '@supabase/supabase-js';

// Solo clave pública (anon): la seguridad la dan las políticas RLS. Nunca service_role en el frontend.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
  { auth: { persistSession: true, autoRefreshToken: true } },
);

/** Devuelve el uid; si no hay sesión, crea una de invitado. */
export async function ensureUid(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user.id;
  const { data: a, error } = await supabase.auth.signInAnonymously();
  if (error || !a.user) throw error ?? new Error('auth');
  return a.user.id;
}
