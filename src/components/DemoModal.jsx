import { useEffect } from 'react'

// Explains what the hosted demo shows and what live mode adds.
export default function DemoModal({ onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal__box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="demo-title">About this demo</h2>
        <p>
          A headless setup for a demo watch brand: WordPress stores the content, a separate React app renders it through the REST API.
        </p>

        <h3>
          <span className="badge__dot badge__dot--static" aria-hidden="true" /> What you see here
        </h3>
        <p>
          This hosted version runs on a saved copy of the WordPress data, so the badge says snapshot. Design,
          categories, search, routing and the post pages all work exactly as they do with a real site.
        </p>

        <h3>
          <span className="badge__dot badge__dot--static badge__dot--on" aria-hidden="true" /> What live mode adds
        </h3>
        <p>
          When the app can reach a WordPress REST API, the badge turns green and posts come straight from that site.
          This runs locally against WordPress (Local by Flywheel) and can be shown on request. With the custom reactions plugin active, post pages also get working reaction buttons.
        </p>

        <button className="modal__btn" type="button" onClick={onClose} autoFocus>
          Got it
        </button>
      </div>
    </div>
  )
}
