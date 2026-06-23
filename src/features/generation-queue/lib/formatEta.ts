export function formatEta(seconds: number): string {
  if (seconds < 60) return `≈ ${seconds} сек`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s > 0 ? `≈ ${m} мин ${s} сек` : `≈ ${m} мин`
}

export function formatCredits(credits: number): string {
  return `${credits} cr`
}

export function formatDuration(startedAt: number, finishedAt: number): string {
  const diff = Math.round((finishedAt - startedAt) / 1000)
  if (diff < 60) return `за ${diff} сек`
  const m = Math.floor(diff / 60)
  return `за ${m} мин`
}
