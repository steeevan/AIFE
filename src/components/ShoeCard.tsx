import { useMemo } from 'react'
import type { Shoe } from '../data/shoes'
import { shoeImages } from '../data/shoes'
import { useReveal } from '../hooks/useReveal'
import { StarRating } from './StarRating'

type Props = {
  shoe: Shoe
  index: number
  onOpen: (shoe: Shoe) => void
}

// One product card. Two stacked images cross-fade on hover (alternate
// angle), the whole card lifts, and it fades + slides up on scroll-in.
export function ShoeCard({ shoe, index, onOpen }: Props) {
  const [ref, inView] = useReveal<HTMLElement>()
  // Generate the SVG angles once per shoe.
  const images = useMemo(() => shoeImages(shoe), [shoe])

  return (
    <article
      ref={ref}
      className={`card${inView ? ' in' : ''}`}
      style={{ '--i': index } as React.CSSProperties}
      onClick={() => onOpen(shoe)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(shoe)
        }
      }}
    >
      <div className="card-media">
        <img className="img-a" src={images[0]} alt={shoe.name} loading="lazy" />
        <img
          className="img-b"
          src={images[1]}
          alt={`${shoe.name} alternate view`}
          loading="lazy"
        />
        <span className="card-cat">{shoe.category}</span>
      </div>

      <div className="card-info">
        <div className="card-brand">{shoe.brand}</div>
        <h3 className="card-name">
          <span>{shoe.name}</span>
        </h3>

        <div className="card-foot">
          <div className="card-rate">
            <StarRating rating={shoe.rating} size={15} />
            <span className="card-score">{shoe.rating.toFixed(1)}</span>
          </div>
          <div className="card-price">${shoe.price}</div>
        </div>
      </div>
    </article>
  )
}
