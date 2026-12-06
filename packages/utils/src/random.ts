export function shuffle<T>(items: readonly T[]): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function randomPage(totalItems: number, pageSize: number): number {
  if (!Number.isFinite(totalItems) || totalItems <= 0 || pageSize <= 0) return 1;
  const pages = Math.ceil(totalItems / pageSize);
  if (pages <= 1) return 1;
  return 1 + Math.floor(Math.random() * pages);
}
