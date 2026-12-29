export default function Header({ live }) {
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
        <span className={`badge badge--${state}`}>
          <span className="badge__dot" aria-hidden="true" />
          {label}
        </span>
      </div>
    </header>
  )
}
