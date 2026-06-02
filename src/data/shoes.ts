// ===========================================================
// DATA LAYER — shoe collection + self-contained product images
// Images are generated as inline SVG data URIs so the dashboard
// always renders (no external image host needed) while still
// supporting multiple "angles" per shoe for hover-swap + carousel.
// ===========================================================

export type Category = 'Running' | 'Lifestyle' | 'Basketball'

export type Status = string

// One rating breakdown, each 0–5.
export type Breakdown = {
  comfort: number
  style: number
  durability: number
  value: number
}

export type Shoe = {
  id: number
  name: string
  brand: string
  category: Category
  rating: number // overall, 3.5–5.0
  price: number // USD
  added: string // ISO date — drives "newest" sort + "in collection since"
  tagline: string
  notes: string
  breakdown: Breakdown
  featured?: boolean
  // Visual palette used to generate the product images.
  c1: string
  c2: string
}

// -----------------------------------------------------------
// SVG product-image generator
// -----------------------------------------------------------

// A stylized side-profile sneaker, drawn once and recolored /
// re-angled per image. Returns an <g> string.
function sneaker(accent: string): string {
  return `
    <g>
      <!-- outsole -->
      <path d="M232 360 L588 360 C600 360 606 372 600 382 C592 396 560 402 520 402 L268 402 C244 402 226 392 224 376 C223 368 226 360 232 360 Z" fill="${accent}"/>
      <!-- upper -->
      <path d="M250 360 C235 360 226 348 230 332 L250 270 C256 252 276 244 296 252 L330 268 C344 274 360 272 376 276 L470 296 C520 306 556 316 586 334 C598 342 596 356 582 360 Z" fill="#ffffff"/>
      <!-- toe cap shadow -->
      <path d="M470 296 C520 306 556 316 586 334 C598 342 596 356 582 360 L500 360 C500 330 486 310 470 296 Z" fill="#000000" fill-opacity="0.06"/>
      <!-- swoosh -->
      <path d="M298 346 C372 326 452 320 560 330 C470 312 386 314 300 332 C299 336 298 341 298 346 Z" fill="${accent}"/>
      <!-- laces -->
      <g stroke="#0a0a0b" stroke-opacity="0.25" stroke-width="5" stroke-linecap="round">
        <line x1="300" y1="300" x2="326" y2="291"/>
        <line x1="309" y1="316" x2="335" y2="307"/>
        <line x1="318" y1="332" x2="344" y2="323"/>
      </g>
      <!-- collar -->
      <path d="M250 270 C256 252 276 244 296 252 L300 262 C282 258 268 264 262 280 Z" fill="#000000" fill-opacity="0.08"/>
    </g>`
}

// Build one image (one "angle") as an encoded SVG data URI.
function buildImage(shoe: Shoe, variant: number): string {
  // Each variant tweaks the gradient angle + shoe transform to read
  // as a different camera angle.
  const gradRot = [12, 130, 240][variant] ?? 0
  const transforms = [
    '',
    'translate(36 -8) scale(1.07) rotate(-4 405 322)',
    'translate(800 0) scale(-1 1)', // mirror = "other side"
  ]
  const shoeTransform = transforms[variant] ?? ''
  const initial = shoe.brand.charAt(0).toUpperCase()

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(${gradRot} 0.5 0.5)">
        <stop offset="0" stop-color="${shoe.c1}"/>
        <stop offset="1" stop-color="${shoe.c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="560" fill="url(#bg)"/>
    <text x="40" y="500" font-family="Arial, sans-serif" font-weight="900" font-size="440" fill="#ffffff" fill-opacity="0.09">${initial}</text>
    <path d="M-40 430 C220 360 540 300 880 150 L880 560 L-40 560 Z" fill="#ffffff" fill-opacity="0.08"/>
    <text x="54" y="84" font-family="Arial, sans-serif" font-weight="800" font-size="30" letter-spacing="3" fill="#ffffff" fill-opacity="0.92">${shoe.brand.toUpperCase()}</text>
    <text x="746" y="516" text-anchor="end" font-family="Arial, sans-serif" font-weight="700" font-size="20" letter-spacing="4" fill="#ffffff" fill-opacity="0.7">${shoe.category.toUpperCase()}</text>
    <ellipse cx="404" cy="430" rx="250" ry="26" fill="#000000" fill-opacity="0.16"/>
    <g transform="${shoeTransform}">${sneaker(shoe.c2)}</g>
  </svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

// Three angles per shoe.
export function shoeImages(shoe: Shoe): string[] {
  return [0, 1, 2].map((v) => buildImage(shoe, v))
}

// -----------------------------------------------------------
// The collection (8 pairs, realistic data)
// -----------------------------------------------------------
export const shoes: Shoe[] = [
  {
    id: 1,
    name: 'Air Jordan 1 Retro High OG',
    brand: 'Jordan',
    category: 'Basketball',
    rating: 5.0,
    price: 180,
    added: '2024-11-02',
    tagline: 'The one that started a dynasty.',
    notes:
      'Grail status. The leather creases perfectly and the colorway goes with everything. Worn carefully — these stay on the rotation forever.',
    breakdown: { comfort: 4.5, style: 5.0, durability: 4.8, value: 4.9 },
    featured: true,
    c1: '#1f1f24',
    c2: '#ff4d12',
  },
  {
    id: 2,
    name: 'Air Force 1 ’07',
    brand: 'Nike',
    category: 'Lifestyle',
    rating: 4.9,
    price: 115,
    added: '2025-03-18',
    tagline: 'An icon, uncomplicated.',
    notes:
      'The default everyday pair. Crisp triple-white that cleans up well. Heavier than it looks but built like a tank.',
    breakdown: { comfort: 4.6, style: 4.9, durability: 5.0, value: 4.8 },
    c1: '#3a3f4b',
    c2: '#9aa3b2',
  },
  {
    id: 3,
    name: 'Air Zoom Pegasus 41',
    brand: 'Nike',
    category: 'Running',
    rating: 4.7,
    price: 139,
    added: '2025-05-09',
    tagline: 'Your daily miles, answered.',
    notes:
      'Workhorse trainer. ReactX foam is springy without being mushy. Took it through a half-marathon block with zero complaints.',
    breakdown: { comfort: 4.9, style: 4.3, durability: 4.6, value: 4.7 },
    c1: '#0b3d2e',
    c2: '#16c47f',
  },
  {
    id: 4,
    name: 'Ultraboost Light',
    brand: 'Adidas',
    category: 'Running',
    rating: 4.6,
    price: 189,
    added: '2025-01-22',
    tagline: 'Energy, returned.',
    notes:
      'Cloud-like Boost cushioning and a sock-fit Primeknit upper. Pricey, but the comfort on long days is hard to beat.',
    breakdown: { comfort: 5.0, style: 4.4, durability: 4.2, value: 4.0 },
    c1: '#101015',
    c2: '#5b6bff',
  },
  {
    id: 5,
    name: '550',
    brand: 'New Balance',
    category: 'Lifestyle',
    rating: 4.8,
    price: 120,
    added: '2025-06-01',
    tagline: 'Court heritage, modern feel.',
    notes:
      'The retro-basketball silhouette that quietly took over. Clean white/grey pair that elevates any fit.',
    breakdown: { comfort: 4.5, style: 4.9, durability: 4.7, value: 4.8 },
    c1: '#2a2f38',
    c2: '#c8ccd4',
  },
  {
    id: 6,
    name: 'LeBron XXI',
    brand: 'Nike',
    category: 'Basketball',
    rating: 4.4,
    price: 199,
    added: '2024-12-15',
    tagline: 'Built for the fourth quarter.',
    notes:
      'Max Air + Zoom for explosive support. Heavy-duty lockdown — best on-court, a bit much for casual wear.',
    breakdown: { comfort: 4.6, style: 4.0, durability: 4.7, value: 4.2 },
    c1: '#241a3a',
    c2: '#a05bff',
  },
  {
    id: 7,
    name: 'Gel-Kayano 31',
    brand: 'Asics',
    category: 'Running',
    rating: 4.3,
    price: 165,
    added: '2025-02-28',
    tagline: 'Stability for the long haul.',
    notes:
      'Supportive stability shoe with plush 4D Guidance. Less flashy, but the recovery-day comfort is elite.',
    breakdown: { comfort: 4.8, style: 3.8, durability: 4.5, value: 4.1 },
    c1: '#0c2233',
    c2: '#2bb3e0',
  },
  {
    id: 8,
    name: 'Suede Classic XXI',
    brand: 'Puma',
    category: 'Lifestyle',
    rating: 3.8,
    price: 75,
    added: '2024-10-10',
    tagline: 'Old-school, on purpose.',
    notes:
      'A streetwear staple since the ’60s. Soft suede scuffs easily, but at the price it is a no-brainer grab.',
    breakdown: { comfort: 4.0, style: 4.3, durability: 3.4, value: 4.6 },
    c1: '#3a1f12',
    c2: '#ff7a3d',
  },
]
