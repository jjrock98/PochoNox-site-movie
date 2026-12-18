import { beforeEach, describe, expect, it, vi } from 'vitest';

// Respuesta según el parámetro `language` de la URL
const mockFetch = (byLang: Record<string, unknown>, status = 200) =>
  vi.fn(async (u: URL | string) => {
    const lang = new URL(String(u)).searchParams.get('language') ?? '';
    return { ok: status === 200, status, json: async () => byLang[lang] };
  });

let tmdb: typeof import('./tmdb.js');
let fetchMock: ReturnType<typeof mockFetch>;

// Módulo nuevo en cada test: la caché es global al módulo
const load = async (byLang: Record<string, unknown>, status = 200) => {
  vi.resetModules();
  fetchMock = mockFetch(byLang, status);
  vi.stubGlobal('fetch', fetchMock);
  tmdb = await import('./tmdb.js');
};

beforeEach(() => vi.unstubAllGlobals());

describe('normLang', () => {
  it('acepta idiomas válidos y cae al default', async () => {
    await load({});
    expect(tmdb.normLang('en-US')).toBe('en-US');
    expect(tmdb.normLang('fr-FR')).toBe('es-MX');
    expect(tmdb.normLang(undefined)).toBe('es-MX');
  });
});

describe('get() fallback ES → EN', () => {
  it('rellena sinopsis vacía desde en-US (detalle)', async () => {
    await load({
      'es-MX': { id: 1, title: 'Matrix', overview: '' },
      'en-US': { id: 1, title: 'The Matrix', overview: 'A hacker...' },
    });
    const d = await tmdb.get('/movie/1', 'es-MX');
    expect(d).toMatchObject({ title: 'Matrix', overview: 'A hacker...' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('no pide en-US si no hay campos vacíos', async () => {
    await load({ 'es-MX': { id: 1, title: 'Matrix', overview: 'Un hacker...' } });
    await tmdb.get('/movie/1', 'es-MX');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('en-US nunca hace fallback', async () => {
    await load({ 'en-US': { id: 1, title: 'X', overview: '' } });
    await tmdb.get('/movie/1', 'en-US');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rellena por id en listas', async () => {
    await load({
      'es-MX': { results: [{ id: 1, title: '', overview: 'ok' }, { id: 2, title: 'Dos', overview: 'ok' }] },
      'en-US': { results: [{ id: 2, title: 'Two', overview: 'x' }, { id: 1, title: 'One', overview: 'x' }] },
    });
    const d = await tmdb.get('/trending/all/week', 'es-MX');
    expect(d.results.map((r: any) => r.title)).toEqual(['One', 'Dos']);
  });

  it('rellena recomendaciones anidadas en el detalle', async () => {
    await load({
      'es-MX': { id: 1, title: 'A', overview: 'a', recommendations: { results: [{ id: 9, title: '', overview: 'b' }] } },
      'en-US': { id: 1, title: 'A', overview: 'a', recommendations: { results: [{ id: 9, title: 'Nine', overview: 'b' }] } },
    });
    const d = await tmdb.get('/movie/1', 'es-MX', { append_to_response: 'recommendations' });
    expect(d.recommendations.results[0].title).toBe('Nine');
  });
});

describe('caché y errores', () => {
  it('reutiliza la respuesta en llamadas idénticas', async () => {
    await load({ 'es-MX': { id: 1, title: 'A', overview: 'a' } });
    await tmdb.get('/movie/1', 'es-MX');
    await tmdb.get('/movie/1', 'es-MX');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('no deja mutar la caché entre llamadas', async () => {
    await load({
      'es-MX': { id: 1, title: 'A', overview: '' },
      'en-US': { id: 1, title: 'A', overview: 'EN' },
    });
    const a = await tmdb.get('/movie/1', 'es-MX');
    a.overview = 'mutado';
    const b = await tmdb.get('/movie/1', 'es-MX');
    expect(b.overview).toBe('EN');
  });

  it('mapea 404 → 404 y otros fallos → 502', async () => {
    await load({}, 404);
    await expect(tmdb.get('/movie/0', 'es-MX')).rejects.toMatchObject({ status: 404 });
    await load({}, 500);
    await expect(tmdb.get('/movie/0', 'es-MX')).rejects.toMatchObject({ status: 502 });
  });
});
