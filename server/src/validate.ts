export class HttpError extends Error {
  constructor(public status: number, message = '') {
    super(message);
  }
}
export const bad = () => new HttpError(400, 'bad request');

const INT = /^\d{1,9}$/;
const DEC = /^\d{1,2}(\.\d{1,2})?$/;

/** Entero opcional en [min,max]; presente pero inválido → 400. */
export function optInt(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined || v === '') return undefined;
  if (typeof v !== 'string' || !INT.test(v)) throw bad();
  const n = Number(v);
  if (n < min || n > max) throw bad();
  return n;
}

export function optNum(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined || v === '') return undefined;
  if (typeof v !== 'string' || !DEC.test(v)) throw bad();
  const n = Number(v);
  if (n < min || n > max) throw bad();
  return n;
}

export const reqId = (v: unknown): number => {
  const n = optInt(v, 1, 999_999_999);
  if (n === undefined) throw bad();
  return n;
};

export function optStr(v: unknown, max: number): string | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== 'string' || v.length > max) throw bad();
  return v;
}

export const oneOf = <T extends string>(v: unknown, allowed: readonly T[]): T | undefined =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : undefined;
