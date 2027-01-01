import { Suspense, lazy, useState } from 'react'
import { formatPrice } from '../utils/watch'
import { supportsWebGL } from '../utils/webgl'

const WatchViewer = lazy(() => import('./WatchViewer'))

const Swatches = ({ colors }) => (
  <span className="swatches" aria-hidden="true">
    {['case', 'dial', 'strap'].map((part) => (
      <span key={part} className="swatches__dot" style={{ background: colors[part] }} />
    ))}
  </span>
)

export default function WatchesPage({ watches, loading, error }) {
  const [selectedId, setSelectedId] = useState(null)
  const [webgl] = useState(supportsWebGL)

  if (loading) return <p className="status">Loading watches…</p>
  if (error) return <p className="status">Could not load watches.</p>
  if (watches.length === 0) {
    return <p className="status">No watches yet. Add one in WordPress under Watches → Add New.</p>
  }

  const current = watches.find((w) => w.id === selectedId) ?? watches[0]

  return (
    <section className="watches">
      <header className="watches__head">
        <p className="eyebrow">The collection · 3D</p>
        <h1>Collection</h1>
        <p className="hero__lead">
          Name, price and colors come from a WordPress custom post type. Turn and zoom each watch: it is rendered live with Three.js.
        </p>
      </header>

      <div className="watches__stage">
        <div className="viewer" role="img" aria-label={`3D model of ${current.name}`}>
          {webgl ? (
            <Suspense fallback={<p className="viewer__status">Loading 3D viewer…</p>}>
              <WatchViewer colors={current.colors} modelUrl={current.modelUrl} liteUrl={current.liteUrl} />
            </Suspense>
          ) : (
            <p className="viewer__status">Your browser cannot show 3D graphics (WebGL).</p>
          )}
          {webgl && <p className="viewer__hint">Drag to rotate · scroll to zoom</p>}
        </div>

        <aside className="watches__info">
          <h2>{current.name}</h2>
          <p className="watches__price">{formatPrice(current.price)}</p>
          {current.description && <p>{current.description}</p>}
          {current.credit && <p className="watches__credit">3D model: {current.credit}</p>}
        </aside>
      </div>

      <ul className="watches__list" aria-label="Choose a watch">
        {watches.map((watch) => (
          <li key={watch.id}>
            <button
              type="button"
              className="watch-pick"
              aria-pressed={watch.id === current.id}
              onClick={() => setSelectedId(watch.id)}
            >
              <Swatches colors={watch.colors} />
              <span className="watch-pick__name">{watch.name}</span>
              <span className="watch-pick__price">{formatPrice(watch.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
