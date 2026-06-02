import type { Shoe } from '../data/shoes'

// A compact strip of headline numbers about the whole collection.
export function StatsStrip({ shoes }: { shoes: Shoe[] }) {
  const total = shoes.length

  const avg =
    total === 0
      ? 0
      : shoes.reduce((sum, s) => sum + s.rating, 0) / total

  // Favorite brand = the brand that appears most often.
  const counts: Record<string, number> = {}
  for (const s of shoes) {
    counts[s.brand] = (counts[s.brand] ?? 0) + 1
  }
  const favorite =
    Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'

  const stats = [
    { value: String(total).padStart(2, '0'), label: 'Pairs in rotation' },
    { value: avg.toFixed(1), label: 'Average rating' },
    { value: favorite, label: 'Favorite brand' },
  ]

  return (
    <div className="stats-strip">
      {stats.map((s) => (
        <div className="stat" key={s.label}>
          <div className="stat-value">{s.value}</div>
          <div className="stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  )
}
