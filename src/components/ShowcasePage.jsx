import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { BRAND } from '../brand'
import { DEFAULT_COLORS } from '../utils/watch'
import { staggerIn } from '../utils/motion'
import { supportsWebGL } from '../utils/webgl'

const WatchViewer = lazy(() => import('./WatchViewer'))

// The model files ship with the site, so this page also works when WordPress is off.
const MODEL = '/models/chronograph/chronograph.glb'
const MODEL_LITE = '/models/chronograph/chronograph-lite.glb'

const FEATURES = [
  { title: 'Tough case', text: 'A thick bezel and guards around the buttons, made to take knocks.' },
  { title: 'World time ring', text: 'City codes around the dial show the time in other zones.' },
  { title: 'Analog and digital', text: 'Hands for a quick look, a digital display for the details.' },
]

// First page: a short presentation with a 3D watch the visitor can turn around.
export default function ShowcasePage() {
  const [webgl] = useState(supportsWebGL)
  const featuresRef = useRef(null)

  useEffect(() => staggerIn(featuresRef.current?.children ?? []), [])

  const picture = (
    <img
      className="viewer__fallback"
      src="/hero-watch.webp"
      width="900"
      height="900"
      alt="A rugged gold and black chronograph watch"
    />
  )

  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">{BRAND} presents · Casio G-Shock</p>
          <h1>
            Built to
            <br />
            take a hit.
          </h1>
          <p className="hero__lead">
            An interactive look at a rugged G-Shock style watch. Drag the watch to turn it around.
          </p>
          <div className="hero__actions">
            <a className="btn" href="#/watches">
              See the collection
            </a>
            <a className="link" href="#/journal">
              Read the journal
            </a>
          </div>
        </div>

        <div className="viewer viewer--showcase" role="img" aria-label="3D model of a rugged watch">
          {webgl ? (
            <Suspense fallback={picture}>
              <WatchViewer colors={DEFAULT_COLORS} modelUrl={MODEL} liteUrl={MODEL_LITE} />
            </Suspense>
          ) : (
            picture
          )}
          {webgl && <p className="viewer__hint">Drag to rotate · scroll to zoom</p>}
        </div>
      </section>

      <section className="features" aria-labelledby="features-title">
        <h2 id="features-title" className="section-title">What you see on the dial</h2>
        <ul ref={featuresRef} className="features__list">
          {FEATURES.map((feature, index) => (
            <li key={feature.title} className="feature">
              <span className="feature__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="explore" aria-label="Explore more">
        <a className="explore__card" href="#/watches">
          <span className="eyebrow">The collection</span>
          <span className="explore__title">Watches from WordPress, in 3D</span>
        </a>
        <a className="explore__card" href="#/journal">
          <span className="eyebrow">The journal</span>
          <span className="explore__title">Articles about the build</span>
        </a>
      </section>

      <section className="built" aria-labelledby="built-title">
        <h2 id="built-title" className="section-title">Under the hood</h2>
        <ul className="flow" aria-label="Data flow">
          <li>WordPress</li>
          <li className="flow__arrow" aria-hidden="true">→</li>
          <li>REST API</li>
          <li className="flow__arrow" aria-hidden="true">→</li>
          <li>React + Three.js</li>
        </ul>
        <p className="built__text">
          The journal and the collection come from WordPress. When WordPress is off, the site shows a saved snapshot
          of the same content.
        </p>
        <a className="link" href="#/how-it-works">
          See how it works
        </a>
      </section>

      <p className="disclaimer">
        An unofficial concept made for a portfolio. Casio and G-Shock are trademarks of Casio Computer Co., Ltd., and
        this page is not connected with Casio. 3D model: Chronograph Watch by Eric Chadwick (DGG), CC BY 4.0.
      </p>
    </>
  )
}
