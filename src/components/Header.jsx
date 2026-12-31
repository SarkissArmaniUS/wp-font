export default function Header({ live, onAbout, current = 'home' }) {
  const state = live === null ? 'loading' : live ? 'live' : 'snapshot'
  const label = live === null ? 'loading…' : live ? 'live WP API' : 'snapshot'
  return (
    <header className="header">
      <div className="wrap header__row">
        <a className="logo" href="#/">
          <span className="logo__mark" aria-hidden="true">{'{ }'}</span>
          <span>
            Blog<b>.</b>headless
          </span>
        </a>
        <nav className="nav" aria-label="Main">
          <a className="nav__link" href="#/" aria-current={current === 'home' ? 'page' : undefined}>
            Articles
          </a>
          <a className="nav__link" href="#/watches" aria-current={current === 'watches' ? 'page' : undefined}>
            Watches
          </a>
        </nav>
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
