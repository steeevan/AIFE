import { useEffect, useState } from 'react'

// A single star glyph.
function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.9l-5.81 3.06 1.11-6.47-4.7-4.58 6.5-.95z" />
    </svg>
  )
}

type Props = {
  rating: number // 0–5
  size?: number // px per star
  delay?: number // ms before the fill animates in
}

// Five gray stars with an accent-gold layer that animates from 0%
// to the rating width when it mounts.
export function StarRating({ rating, size = 18, delay = 0 }: Props) {
  const [filled, setFilled] = useState(false)
  const pct = (Math.max(0, Math.min(5, rating)) / 5) * 100

  useEffect(() => {
    // Next tick so the transition has a 0% start to animate from.
    const t = setTimeout(() => setFilled(true), 40)
    return () => clearTimeout(t)
  }, [])

  return (
    <span
      className="stars"
      style={{ '--s': `${size}px` } as React.CSSProperties}
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      <span className="stars-track">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} />
        ))}
      </span>
      <span
        className="stars-fill"
        style={{ width: filled ? `${pct}%` : '0%', transitionDelay: `${delay}ms` }}
      >
        <span className="stars-inner">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} />
          ))}
        </span>
      </span>
    </span>
  )
}
