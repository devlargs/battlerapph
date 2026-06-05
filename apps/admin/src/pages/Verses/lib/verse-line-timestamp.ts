export function parseTimestampInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 0;
  }

  const parts = trimmed.split(':');
  if (parts.length !== 2) {
    return null;
  }

  const mins = Number(parts[0]);
  const secs = Number(parts[1]);

  if (!Number.isFinite(mins) || !Number.isFinite(secs) || mins < 0 || secs < 0 || secs >= 60) {
    return null;
  }

  return Math.floor(mins) * 60 + Math.floor(secs);
}
