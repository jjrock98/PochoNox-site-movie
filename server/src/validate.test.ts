import { describe, expect, it } from 'vitest';
import { oneOf, optInt, optNum, optStr, reqId } from './validate.js';

describe('validate', () => {
  it('optInt: rango, formato y arrays', () => {
    expect(optInt(undefined, 1, 5)).toBeUndefined();
    expect(optInt('3', 1, 5)).toBe(3);
    expect(() => optInt('6', 1, 5)).toThrow();
    expect(() => optInt('1e3', 1, 5000)).toThrow();
    expect(() => optInt(['1'], 1, 5)).toThrow();
  });
  it('optNum / reqId / optStr / oneOf', () => {
    expect(optNum('7.5', 0, 10)).toBe(7.5);
    expect(() => optNum('11', 0, 10)).toThrow();
    expect(() => reqId('abc')).toThrow();
    expect(reqId('603')).toBe(603);
    expect(() => optStr('x'.repeat(101), 100)).toThrow();
    expect(oneOf('tv', ['movie', 'tv'] as const)).toBe('tv');
    expect(oneOf('x', ['movie', 'tv'] as const)).toBeUndefined();
  });
});
