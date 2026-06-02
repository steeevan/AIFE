import { useEffect, useState } from 'react'

// A welcome popup that shows on every page load / refresh.
// (No localStorage check — it appears fresh each time the page mounts.)
export function WelcomePopup() {
  const [open, setOpen] = useState(true)

  // Lock body scroll + allow Escape to dismiss while it's open.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null

  return (
    <div className="welcome-overlay" onClick={() => setOpen(false)}>
      <div
        className="welcome"
        role="dialog"
        aria-modal="true"
        aria-label="Welcome"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="welcome-close"
          onClick={() => setOpen(false)}
          aria-label="Close"
        >
          ✕
        </button>

        <span className="welcome-eyebrow">Just in</span>
        <h2 className="welcome-title">
          Welcome to <span>SOLE</span>
        </h2>
        <p className="welcome-copy">
          A hand-picked collection of the pairs worth talking about. Filter by
          category, sort by rating, and tap any shoe to dig into the details.
        </p>

        <button className="welcome-cta" onClick={() => setOpen(false)}>
          Browse the collection
        </button>
      </div>
    </div>
  )
}
