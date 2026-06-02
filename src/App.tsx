import { useMemo, useState } from 'react'
import './App.css'
import { shoes as allShoes, shoeImages } from './data/shoes'
import type { Category, Shoe } from './data/shoes'
import { StatsStrip } from './components/StatsStrip'
import { ShoeCard } from './components/ShoeCard'
import { ShoeModal } from './components/ShoeModal'
import { StarRating } from './components/StarRating'
import { WelcomePopup } from './components/WelcomePopup'

type Sort = 'rating' | 'newest' | 'name'

const categories: (Category | 'All')[] = [
  'All',
  'Running',
  'Lifestyle',
  'Basketball',
]

function App() {
  // --- Filter / sort state ---
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [brand, setBrand] = useState<string>('All')
  const [sort, setSort] = useState<Sort>('rating')

  // --- Selected shoe for the detail modal ---
  const [selected, setSelected] = useState<Shoe | null>(null)

  // The featured "shoe of the moment" for the hero.
  const hero = useMemo(
    () => allShoes.find((s) => s.featured) ?? allShoes[0],
    [],
  )
  const heroImages = useMemo(() => shoeImages(hero), [hero])

  // Unique brand list for the filter dropdown.
  const brands = useMemo(
    () => ['All', ...Array.from(new Set(allShoes.map((s) => s.brand)))],
    [],
  )

  // Apply filters, then sort. useMemo keeps it cheap.
  const visible = useMemo(() => {
    let list = allShoes.filter((s) => {
      const okCat = category === 'All' || s.category === category
      const okBrand = brand === 'All' || s.brand === brand
      return okCat && okBrand
    })

    list = [...list].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating
      if (sort === 'newest')
        return new Date(b.added).getTime() - new Date(a.added).getTime()
      return a.name.localeCompare(b.name)
    })

    return list
  }, [category, brand, sort])

  return (
    <div className="page">
      {/* Shows on every page load / refresh */}
      <WelcomePopup />

      {/* ===================== HERO ===================== */}
      <header className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-shape" aria-hidden="true" />

        <div className="hero-inner">
          <div className="hero-copy">
            <span className="hero-eyebrow">Shoe of the moment</span>
            <h1 className="hero-title">{hero.name}</h1>
            <p className="hero-tagline">{hero.tagline}</p>
            <div className="hero-rate">
              <StarRating rating={hero.rating} size={22} />
              <span className="hero-score">{hero.rating.toFixed(1)}</span>
            </div>
            <button
              className="hero-cta"
              onClick={() => setSelected(hero)}
              type="button"
            >
              Explore this pair
            </button>
          </div>

          <div className="hero-media">
            <img src={heroImages[0]} alt={hero.name} className="hero-img" />
          </div>
        </div>

        <div className="hero-wordmark" aria-hidden="true">
          SOLE
        </div>
      </header>

      {/* ===================== STATS ===================== */}
      <section className="section">
        <StatsStrip shoes={allShoes} />
      </section>

      {/* ===================== FILTER / SORT BAR ===================== */}
      <section className="section">
        <div className="toolbar">
          <div className="chip-group">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className={`chip${category === c ? ' active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="selects">
            <label className="select">
              <span>Brand</span>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              >
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="select">
              <span>Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
              >
                <option value="rating">Top rated</option>
                <option value="newest">Newest</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* ===================== GRID ===================== */}
      <main className="section grid-wrap">
        {visible.length === 0 ? (
          <p className="empty">No pairs match those filters.</p>
        ) : (
          // Key changes with the filters → the grid remounts and the
          // staggered card-in animation replays smoothly on every change.
          <div className="grid" key={`${category}-${brand}-${sort}`}>
            {visible.map((shoe, i) => (
              <ShoeCard
                key={shoe.id}
                shoe={shoe}
                index={i}
                onOpen={setSelected}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <span className="footer-mark">SOLE</span>
        <span>A personal shoe collection · {allShoes.length} pairs and counting</span>
      </footer>

      {/* ===================== MODAL ===================== */}
      {/* key per shoe → fresh carousel + animation state on every open */}
      <ShoeModal
        key={selected?.id ?? 'none'}
        shoe={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}

export default App
