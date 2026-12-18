import { afterEach, describe, expect, it, vi } from 'vitest';

// Se fijan TODAS las env para que un client/.env local no contamine los tests
const load = async (env: Record<string, string> = {}) => {
  vi.resetModules();
  const all = {
    VITE_PLAYER_BASE_URL: '', VITE_PLAYER_SERVERS: '', VITE_PLAYER_AUTOPLAY: 'false', VITE_PLAYER_USE_IMDB: 'false',
    ...env,
  };
  for (const [k, v] of Object.entries(all)) vi.stubEnv(k, v);
  return import('./players');
};
afterEach(() => vi.unstubAllEnvs());

const S = (o: object) => JSON.stringify([{ id: 'a', name: 'A', movie: 'https://a.test/m/{id}', tv: 'https://a.test/t/{id}/{season}/{episode}', ...o }]);

describe('getServers', () => {
  it('fallback a VITE_PLAYER_BASE_URL (sin barra final)', async () => {
    const { getServers } = await load({ VITE_PLAYER_BASE_URL: 'https://player.test/embed/' });
    const [s] = getServers();
    expect(getServers()).toHaveLength(1);
    expect(s.movieUrl(603)).toBe('https://player.test/embed/movie/603');
    expect(s.tvUrl(1399, 2, 5)).toBe('https://player.test/embed/tv/1399/2/5');
  });

  it('lee VITE_PLAYER_SERVERS y respeta enabled:false', async () => {
    const json = JSON.stringify([
      { id: 'a', name: 'A', movie: 'https://a.test/m/{id}', tv: 'https://a.test/t/{id}/{season}/{episode}' },
      { id: 'b', name: 'B', enabled: false, movie: 'https://b.test/m/{id}', tv: 'https://b.test/t/{id}/{season}/{episode}' },
      { id: 'c', movie: 'https://c.test/?t={id}', tv: 'https://c.test/?t={id}&s={season}&e={episode}' },
    ]);
    const { getServers } = await load({ VITE_PLAYER_SERVERS: json });
    const list = getServers();
    expect(list.map((s) => s.id)).toEqual(['a', 'c']);
    expect(list[1].name).toBe('Servidor 3');
    expect(list[1].tvUrl(10, 2, 3)).toBe('https://c.test/?t=10&s=2&e=3');
  });

  it('descarta entradas inválidas y cae al fallback', async () => {
    for (const bad of [{ movie: 'http://a.test/{id}' }, { movie: 'https://a.test/x' }, { id: 'a b' }, { tv: 'https://a.test/{id}' }]) {
      const { getServers } = await load({ VITE_PLAYER_SERVERS: S(bad), VITE_PLAYER_BASE_URL: 'https://fb.test' });
      expect(getServers().map((s) => s.id)).toEqual(['s1']);
    }
    const { getServers } = await load({ VITE_PLAYER_SERVERS: '{no json', VITE_PLAYER_BASE_URL: 'https://fb.test' });
    expect(getServers()).toHaveLength(1);
  });

  it('sin configuración devuelve lista vacía', async () => {
    const { getServers } = await load();
    expect(getServers()).toEqual([]);
  });
});

describe('URLs', () => {
  it('USE_IMDB: usa tt... si es válido, si no TMDB', async () => {
    const { getServers } = await load({ VITE_PLAYER_SERVERS: S({}), VITE_PLAYER_USE_IMDB: 'true' });
    const [s] = getServers();
    expect(s.movieUrl(603, 'tt0133093')).toBe('https://a.test/m/tt0133093');
    expect(s.movieUrl(603, 'bad id')).toBe('https://a.test/m/603');
    expect(s.tvUrl(1399, 1, 1, 'tt0944947')).toBe('https://a.test/t/tt0944947/1/1');
  });

  it('autoplay agrega ?autoplay=1 (o &autoplay=1 si ya hay query)', async () => {
    const a = await load({ VITE_PLAYER_SERVERS: S({}), VITE_PLAYER_AUTOPLAY: 'true' });
    expect(a.getServers()[0].movieUrl(1)).toBe('https://a.test/m/1?autoplay=1');
    const b = await load({ VITE_PLAYER_SERVERS: S({ movie: 'https://a.test/m?id={id}' }), VITE_PLAYER_AUTOPLAY: 'true' });
    expect(b.getServers()[0].movieUrl(1)).toBe('https://a.test/m?id=1&autoplay=1');
  });
});