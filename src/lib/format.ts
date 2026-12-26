export function formatScore(score: number, decimals = 1): string {
  const safe = Number.isFinite(score) ? score : 0;
  return safe.toFixed(decimals);
}

export function trimScore(score: number): string {
  const safe = Math.round(score * 10) / 10;
  return Number.isInteger(safe) ? String(safe) : safe.toFixed(1);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '日期未知';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

export function reportCode(id: string): string {
  if (id === 'demo') return 'YL-DEMO-001';
  const compact = id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase();
  return `YL-${compact || 'REPORT'}`;
}

export function formatElapsed(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}
