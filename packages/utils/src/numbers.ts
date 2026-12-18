export function formatViewCount(views?: number | null): string {
  if (!views || views <= 0) return '0 views';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${Math.round(views / 1_000)}K views`;
  return `${views.toLocaleString('en-US')} views`;
}

export function formatCount(value?: number | null): string {
  if (!value || !Number.isFinite(value) || value <= 0) return '0';
  return Math.round(value).toLocaleString('en-US');
}
