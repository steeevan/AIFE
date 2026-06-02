import { useEffect, useMemo, useState } from 'react'
import type { Shoe } from '../data/shoes'
import { shoeImages } from '../data/shoes'
import { StarRating } from './StarRating'

type Props = {
  shoe: Shoe | null
  onClose: () => void
}

// Animated bar for one rating dimension (comfort, style, ...).
function BreakdownBar({
  label,
  value,
  go,
  delay,
}: {
  label: string
  value: number
  go: boolean
  delay: number
}) {
  return (
    <div className="bd-row">
      <span className="bd-label">{label}</span>
      <span className="bd-track">
        <span
          className="bd-fill"
          style={{
            width: go ? `${(value / 5) * 100}%` : '0%',
            transitionDelay: `${delay}ms`,
          }}
        />
      </span>
      <span className="bd-num">{value.toFixed(1)}</span>
    </div>
  )
}

export function ShoeModal({ shoe, onClose }: Props) {
  const [index, setIndex] = useState(0)
  const [go, setGo] = useState(false)
  const images = useMemo(() => (shoe ? shoeImages(shoe) : []), [shoe])

  // Trigger the breakdown-bar animation just after mount. (The parent
  // gives this modal a `key` per shoe, so state starts fresh each open —
  // no manual reset needed here.)
  useEffect(() => {
    const t = setTimeout(() => setGo(true), 80)
    return () => clearTimeout(t)
  }, [])

  // Lock body scroll + wire up Escape / arrow keys while open.
  useEffect(() => {
    if (!shoe) return
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % images.length)
      if (e.key === 'ArrowLeft')
        setIndex((i) => (i - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [shoe, images.length, onClose])

  if (!shoe) return null

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length)
  const next = () => setIndex((i) => (i + 1) % images.length)

  const added = new Date(shoe.added).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={shoe.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {/* ---- Gallery / carousel ---- */}
        <div className="gallery">
          <div className="gallery-stage">
            <img src={images[index]} alt={`${shoe.name} view ${index + 1}`} />
            <button
              className="gal-nav prev"
              onClick={prev}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              className="gal-nav next"
              onClick={next}
              aria-label="Next image"
            >
              ›
            </button>
          </div>
          <div className="gallery-thumbs">
            {images.map((src, i) => (
              <button
                key={i}
                className={`thumb${i === index ? ' active' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`View ${i + 1}`}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>

        {/* ---- Details ---- */}
        <div className="modal-info">
          <div className="modal-brand">{shoe.brand}</div>
          <h2 className="modal-name">{shoe.name}</h2>
          <p className="modal-tag">{shoe.tagline}</p>

          <div className="modal-rate">
            <StarRating rating={shoe.rating} size={20} />
            <span className="modal-score">{shoe.rating.toFixed(1)}</span>
            <span className="modal-cat">{shoe.category}</span>
          </div>

          <div className="modal-breakdown">
            <BreakdownBar label="Comfort" value={shoe.breakdown.comfort} go={go} delay={0} />
            <BreakdownBar label="Style" value={shoe.breakdown.style} go={go} delay={90} />
            <BreakdownBar label="Durability" value={shoe.breakdown.durability} go={go} delay={180} />
            <BreakdownBar label="Value" value={shoe.breakdown.value} go={go} delay={270} />
          </div>

          <p className="modal-notes">{shoe.notes}</p>

          <div className="modal-meta">
            <div>
              <span className="meta-k">Price</span>
              <span className="meta-v">${shoe.price}</span>
            </div>
            <div>
              <span className="meta-k">In collection since</span>
              <span className="meta-v">{added}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
