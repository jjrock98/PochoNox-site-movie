import { afterEach, describe, expect, it, vi } from 'vitest';

// Las env se leen al cargar el módulo: se re-importa con cada configuración
const load = async (env: Record<string, string> = {}) => {
  vi.resetModules();
  vi.stubEnv('VITE_PLAYER_BASE_URL', 'https://player.test/embed/');
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import('./player');
};

afterEach(() => vi.unstubAllEnvs());

describe('playerUrl', () => {
  it('película: quita la barra final de la base', async () => {
    const { playerUrl } = await load();
    expect(playerUrl('movie', '603')).toBe('https://player.test/embed/movie/603');
  });

  it('serie: temporada y episodio, con default 1/1', async () => {
    const { playerUrl } = await load();
    expect(playerUrl('tv', '1399', 2, 5)).toBe('https://player.test/embed/tv/1399/2/5');
    expect(playerUrl('tv', '1399')).toBe('https://player.test/embed/tv/1399/1/1');
  });

  it('acepta IDs de IMDb', async () => {
    const { playerUrl } = await load();
    expect(playerUrl('movie', 'tt0133093')).toBe('https://player.test/embed/movie/tt0133093');
  });

  it('escapa IDs con caracteres raros', async () => {
    const { playerUrl } = await load();
    expect(playerUrl('movie', '1/../x')).toBe('https://player.test/embed/movie/1%2F..%2Fx');
  });

  it('autoplay: por env y con override explícito', async () => {
    const on = await load({ VITE_PLAYER_AUTOPLAY: 'true' });
    expect(on.playerUrl('movie', '1')).toMatch(/\?autoplay=1$/);
    expect(on.playerUrl('movie', '1', 1, 1, false)).not.toContain('autoplay');

    const off = await load({ VITE_PLAYER_AUTOPLAY: 'false' });
    expect(off.playerUrl('movie', '1')).not.toContain('autoplay');
    expect(off.playerUrl('movie', '1', 1, 1, true)).toMatch(/\?autoplay=1$/);
  });
});

describe('playerId', () => {
  it('usa TMDB por defecto', async () => {
    const { playerId } = await load();
    expect(playerId(603, 'tt0133093')).toBe('603');
  });

  it('usa IMDb si está activado y es válido; si no, cae a TMDB', async () => {
    const { playerId } = await load({ VITE_PLAYER_USE_IMDB: 'true' });
    expect(playerId(603, 'tt0133093')).toBe('tt0133093');
    expect(playerId(603, null)).toBe('603');
    expect(playerId(603, 'bad id')).toBe('603');
  });
});
