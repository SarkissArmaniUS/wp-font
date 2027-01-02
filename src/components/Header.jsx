import { BRAND } from '../brand'

// Small dial icon, drawn here so no image file is needed.
const Dial = () => (
  <svg className="logo__mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 6.5V12l3.5 2" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

export default function Header({ live, onAbout, current = 'home' }) {
  const state = live === null ? 'loading' : live ? 'live' : 'snapshot'
  const label = live === null ? 'loading…' : live ? 'live WP API' : 'snapshot'
  return (
    <header className="header">
      <div className="wrap header__row">
        <nav className="nav" aria-label="Main">
          <a className="nav__link" href="#/watches" aria-current={current === 'watches' ? 'page' : undefined}>
            Collection
          </a>
          <a className="nav__link" href="#/journal" aria-current={current === 'journal' ? 'page' : undefined}>
            Journal
          </a>
          <a className="nav__link" href="#/how-it-works" aria-current={current === 'how' ? 'page' : undefined}>
            How it works
          </a>
        </nav>
        <a className="logo" href="#/" aria-label={`${BRAND}, home`}>
          <Dial />
          <span>{BRAND}</span>
        </a>
        <div className="header__actions">
          <button className="about" type="button" onClick={onAbout}>
            About this demo
          </button>
          <span className={`badge badge--${state}`}>
            <span className="badge__dot" aria-hidden="true" />
            {label}
          </span>
        </div>
      </div>
    </header>
  )
}
